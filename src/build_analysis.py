from __future__ import annotations

import gzip
import hashlib
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "data" / "raw"
OUT_DIR = ROOT / "data" / "processed"
REPORTS_DIR = ROOT / "reports"
OUT_DIR.mkdir(parents=True, exist_ok=True)
REPORTS_DIR.mkdir(parents=True, exist_ok=True)

COLS = ["InvoiceNo", "StockCode", "Description", "Quantity", "InvoiceDate", "UnitPrice", "CustomerID", "Country"]
parts = sorted(RAW_DIR.glob("uci_online_retail_part*.csv.gz"))
if len(parts) != 3:
    raise FileNotFoundError("Expected three UCI Online Retail source parts in data/raw")

frames = []
for part in parts:
    frame = pd.read_csv(part, compression="gzip", dtype={"InvoiceNo": "string", "StockCode": "string", "Description": "string", "CustomerID": "string", "Country": "string"})
    frame = frame[COLS]
    frames.append(frame)
raw = pd.concat(frames, ignore_index=True)
raw["InvoiceDate"] = pd.to_datetime(raw["InvoiceDate"], format="mixed", errors="coerce")
raw["Quantity"] = pd.to_numeric(raw["Quantity"], errors="coerce")
raw["UnitPrice"] = pd.to_numeric(raw["UnitPrice"], errors="coerce")
raw["CustomerID"] = pd.to_numeric(raw["CustomerID"], errors="coerce").astype("Int64")
raw_description_missing = raw["Description"].isna()
raw["InvoiceNo"] = raw["InvoiceNo"].str.strip()
raw["StockCode"] = raw["StockCode"].str.strip()
raw["Country"] = raw["Country"].str.strip()
raw["Description"] = raw["Description"].fillna("Unknown description").str.strip().str.replace(r"\s+,", ",", regex=True)

raw_rows = len(raw)
raw_cancel_invoice = raw["InvoiceNo"].str.upper().str.startswith("C", na=False)
raw_negative_qty = raw["Quantity"].lt(0)
raw_nonpositive_price = raw["UnitPrice"].le(0)
raw_dupes = int(raw.duplicated(subset=COLS, keep="first").sum())
dedup = raw.drop_duplicates(subset=COLS, keep="first").copy()
invoice_missing = dedup["InvoiceNo"].isna() | dedup["InvoiceNo"].eq("")
stock_missing = dedup["StockCode"].isna() | dedup["StockCode"].eq("")
date_missing = dedup["InvoiceDate"].isna()
country_missing = dedup["Country"].isna() | dedup["Country"].eq("")
bad_required = invoice_missing | stock_missing | date_missing | country_missing | dedup["Quantity"].isna() | dedup["UnitPrice"].isna()
cancel_invoice = dedup["InvoiceNo"].str.upper().str.startswith("C", na=False)
negative_qty = dedup["Quantity"].lt(0)
nonpositive_price = dedup["UnitPrice"].le(0)
numeric_invoice = dedup["InvoiceNo"].str.fullmatch(r"\d+", na=False)
non_sales_invoice = dedup["InvoiceNo"].notna() & dedup["InvoiceNo"].ne("") & ~numeric_invoice & ~cancel_invoice

adjustment_mask = (cancel_invoice | negative_qty) & dedup["UnitPrice"].gt(0) | non_sales_invoice
returns = dedup.loc[~bad_required & adjustment_mask].copy()
returns["LineValueGBP"] = returns["Quantity"] * returns["UnitPrice"]
returns["AdjustmentValueGBP"] = returns["LineValueGBP"].abs()
returns["AdjustmentReason"] = "Other adjustment"
returns.loc[returns["InvoiceNo"].str.upper().str.startswith("C", na=False), "AdjustmentReason"] = "Cancellation invoice"
returns.loc[~returns["InvoiceNo"].str.upper().str.startswith("C", na=False) & returns["Quantity"].lt(0), "AdjustmentReason"] = "Negative quantity"
returns.loc[non_sales_invoice.loc[returns.index], "AdjustmentReason"] = "Non-sales adjustment invoice"

sales = dedup.loc[
    ~bad_required
    & ~nonpositive_price
    & ~adjustment_mask
    & dedup["Quantity"].gt(0)
    & dedup["UnitPrice"].gt(0)
].copy()
sales["LineRevenueGBP"] = sales["Quantity"] * sales["UnitPrice"]
sales["CustomerID"] = sales["CustomerID"].astype("Int64")
sales["MonthStart"] = sales["InvoiceDate"].dt.to_period("M").dt.to_timestamp()
sales["Year"] = sales["InvoiceDate"].dt.year.astype("int16")
sales["MonthNumber"] = sales["InvoiceDate"].dt.month.astype("int8")
sales["MonthName"] = sales["InvoiceDate"].dt.strftime("%b %Y")
sales["DayOfWeek"] = sales["InvoiceDate"].dt.day_name()
sales["Hour"] = sales["InvoiceDate"].dt.hour.astype("int8")
sales["KnownCustomer"] = sales["CustomerID"].notna()

raw_date_min = raw["InvoiceDate"].min()
raw_date_max = raw["InvoiceDate"].max()
partial_month = raw_date_max.to_period("M").to_timestamp()
monthly = sales.groupby("MonthStart", as_index=False).agg(
    RevenueGBP=("LineRevenueGBP", "sum"),
    Orders=("InvoiceNo", "nunique"),
    Units=("Quantity", "sum"),
    Customers=("CustomerID", "nunique"),
    SalesLines=("InvoiceNo", "size"),
)
monthly["AOV_GBP"] = monthly["RevenueGBP"] / monthly["Orders"]
monthly["PeriodStatus"] = monthly["MonthStart"].eq(partial_month).map({True: "Partial month", False: "Full month"})

by_country = sales.groupby("Country", as_index=False).agg(
    RevenueGBP=("LineRevenueGBP", "sum"),
    Orders=("InvoiceNo", "nunique"),
    Customers=("CustomerID", "nunique"),
    Units=("Quantity", "sum"),
)
by_country["RevenueSharePct"] = by_country["RevenueGBP"] / by_country["RevenueGBP"].sum() * 100
by_country = by_country.sort_values("RevenueGBP", ascending=False)

by_product = sales.groupby(["StockCode", "Description"], as_index=False).agg(
    RevenueGBP=("LineRevenueGBP", "sum"),
    Units=("Quantity", "sum"),
    Orders=("InvoiceNo", "nunique"),
)
by_product = by_product.sort_values("RevenueGBP", ascending=False)
by_product["RevenueSharePct"] = by_product["RevenueGBP"] / by_product["RevenueGBP"].sum() * 100
by_product["ServiceLikeCode"] = by_product["StockCode"].isin(["DOT", "POST"])

known_sales = sales.loc[sales["CustomerID"].notna()].copy()
customer = known_sales.groupby("CustomerID", as_index=False).agg(
    RevenueGBP=("LineRevenueGBP", "sum"),
    Orders=("InvoiceNo", "nunique"),
    Units=("Quantity", "sum"),
    FirstOrder=("InvoiceDate", "min"),
    LastOrder=("InvoiceDate", "max"),
    Country=("Country", "last"),
)
as_of = sales["InvoiceDate"].max().normalize()
customer["RecencyDays"] = (as_of - customer["LastOrder"].dt.normalize()).dt.days
customer["FrequencyOrders"] = customer["Orders"]
customer["MonetaryGBP"] = customer["RevenueGBP"]
customer["FirstPurchaseMonth"] = customer["FirstOrder"].dt.to_period("M").dt.to_timestamp()
customer["R_Score"] = pd.qcut(customer["RecencyDays"].rank(method="first"), 5, labels=[5, 4, 3, 2, 1]).astype("int8")
customer["F_Score"] = pd.qcut(customer["Orders"].rank(method="first"), 5, labels=[1, 2, 3, 4, 5]).astype("int8")
customer["M_Score"] = pd.qcut(customer["RevenueGBP"].rank(method="first"), 5, labels=[1, 2, 3, 4, 5]).astype("int8")
customer["RFM_Score"] = customer["R_Score"] + customer["F_Score"] + customer["M_Score"]
customer["RFM_Tier"] = pd.cut(customer["RFM_Score"], bins=[2, 7, 11, 15], labels=["Re-engage", "Grow", "Core"])

invoice = sales.groupby("InvoiceNo", as_index=False).agg(
    InvoiceDate=("InvoiceDate", "min"),
    RevenueGBP=("LineRevenueGBP", "sum"),
    Country=("Country", "first"),
    CustomerID=("CustomerID", "first"),
    Units=("Quantity", "sum"),
)

quality = {
    "raw_rows": raw_rows,
    "raw_columns": len(COLS),
    "raw_exact_duplicate_rows": raw_dupes,
    "missing_customer_id_rows": int(raw["CustomerID"].isna().sum()),
    "missing_customer_id_pct": float(raw["CustomerID"].isna().mean() * 100),
    "missing_description_rows": int(raw_description_missing.sum()),
    "missing_country_rows": int(raw["Country"].isna().sum()),
    "raw_cancellation_invoice_rows": int(raw_cancel_invoice.sum()),
    "raw_negative_quantity_rows": int(raw_negative_qty.sum()),
    "raw_zero_or_negative_price_rows": int(raw_nonpositive_price.sum()),
    "cancellation_invoice_rows_after_dedup": int(cancel_invoice.sum()),
    "negative_quantity_rows_after_dedup": int(negative_qty.sum()),
    "non_sales_invoice_rows_after_dedup": int(non_sales_invoice.sum()),
    "zero_or_negative_price_rows_after_dedup": int(nonpositive_price.sum()),
    "nonpositive_price_rows_excluded_from_sales": int((nonpositive_price & ~adjustment_mask).sum()),
    "missing_required_field_rows_after_dedup": int(bad_required.sum()),
    "analysis_sales_rows": int(len(sales)),
    "return_or_adjustment_rows": int(len(returns)),
    "analysis_period_start": raw_date_min.strftime("%Y-%m-%d"),
    "analysis_period_end": raw_date_max.strftime("%Y-%m-%d"),
    "country_count": int(raw["Country"].nunique()),
    "sku_count_raw": int(raw["StockCode"].nunique()),
    "known_customers": int(customer["CustomerID"].nunique()),
    "sales_revenue_before_returns_gbp": float(sales["LineRevenueGBP"].sum()),
    "return_adjustment_value_gbp_abs": float(returns["AdjustmentValueGBP"].sum()),
    "sales_orders": int(sales["InvoiceNo"].nunique()),
    "sales_units": int(sales["Quantity"].sum()),
    "largest_positive_line_gbp": float(sales["LineRevenueGBP"].max()),
    "largest_positive_line_revenue_share_pct": float(sales["LineRevenueGBP"].max() / sales["LineRevenueGBP"].sum() * 100),
    "largest_positive_line_quantity": int(sales.loc[sales["LineRevenueGBP"].idxmax(), "Quantity"]),
    "largest_positive_line_stock_code": str(sales.loc[sales["LineRevenueGBP"].idxmax(), "StockCode"]),
    "largest_positive_line_description": str(sales.loc[sales["LineRevenueGBP"].idxmax(), "Description"]),
    "largest_positive_line_invoice": str(sales.loc[sales["LineRevenueGBP"].idxmax(), "InvoiceNo"]),
    "known_customer_revenue_gbp": float(known_sales["LineRevenueGBP"].sum()),
    "anonymous_customer_revenue_gbp": float(sales.loc[sales["CustomerID"].isna(), "LineRevenueGBP"].sum()),
    "anonymous_revenue_share_pct": float(sales.loc[sales["CustomerID"].isna(), "LineRevenueGBP"].sum() / sales["LineRevenueGBP"].sum() * 100),
    "repeat_customers": int(customer["Orders"].ge(2).sum()),
    "repeat_customer_share_pct_of_identified": float(customer["Orders"].ge(2).mean() * 100),
    "repeat_customer_revenue_share_pct_of_identified": float(customer.loc[customer["Orders"].ge(2), "RevenueGBP"].sum() / customer["RevenueGBP"].sum() * 100),
    "rfm_core_customers": int(customer["RFM_Tier"].eq("Core").sum()),
    "rfm_core_revenue_share_pct_of_identified": float(customer.loc[customer["RFM_Tier"].eq("Core"), "RevenueGBP"].sum() / customer["RevenueGBP"].sum() * 100),
    "top_country": str(by_country.iloc[0]["Country"]),
    "top_country_revenue_share_pct": float(by_country.iloc[0]["RevenueSharePct"]),
    "top_10_sku_revenue_share_pct": float(by_product.head(10)["RevenueGBP"].sum() / sales["LineRevenueGBP"].sum() * 100),
    "partial_month": partial_month.strftime("%Y-%m"),
    "largest_full_month": str(monthly.loc[monthly["PeriodStatus"].eq("Full month")].sort_values("RevenueGBP", ascending=False).iloc[0]["MonthStart"].strftime("%Y-%m")),
}

sales_columns = ["InvoiceNo", "StockCode", "Description", "Quantity", "InvoiceDate", "UnitPrice", "CustomerID", "Country", "LineRevenueGBP", "MonthStart", "Year", "MonthNumber", "MonthName", "DayOfWeek", "Hour", "KnownCustomer"]
sales[sales_columns].to_csv(OUT_DIR / "sales_clean.csv.gz", index=False, compression={"method": "gzip", "compresslevel": 6}, date_format="%Y-%m-%d %H:%M:%S")
returns.to_csv(OUT_DIR / "returns_audit.csv", index=False, date_format="%Y-%m-%d %H:%M:%S")
monthly.to_csv(OUT_DIR / "monthly_kpis.csv", index=False, date_format="%Y-%m-%d")
by_country.to_csv(OUT_DIR / "country_kpis.csv", index=False)
by_product.to_csv(OUT_DIR / "product_kpis.csv", index=False)
customer.to_csv(OUT_DIR / "customer_rfm.csv", index=False, date_format="%Y-%m-%d %H:%M:%S")
invoice.to_csv(OUT_DIR / "invoice_kpis.csv", index=False, date_format="%Y-%m-%d %H:%M:%S")
(REPORTS_DIR / "analysis_summary.json").write_text(json.dumps(quality, indent=2), encoding="utf-8")
pd.DataFrame([{"metric": key, "value": value} for key, value in quality.items()]).to_csv(REPORTS_DIR / "data_quality_summary.csv", index=False)
presentation_data = {
    "summary": quality,
    "monthly": [
        {"month": row["MonthStart"].strftime("%Y-%m"), "revenue_gbp": float(row["RevenueGBP"]), "period_status": row["PeriodStatus"]}
        for _, row in monthly.iterrows()
    ],
    "countries": [
        {"country": str(row["Country"]), "revenue_gbp": float(row["RevenueGBP"]), "share_pct": float(row["RevenueSharePct"])}
        for _, row in by_country.head(5).iterrows()
    ],
    "products": [
        {"stock_code": str(row["StockCode"]), "description": str(row["Description"]), "revenue_gbp": float(row["RevenueGBP"])}
        for _, row in by_product.loc[~by_product["ServiceLikeCode"]].head(5).iterrows()
    ],
    "rfm_tiers": [
        {"tier": str(tier), "customers": int(customer["RFM_Tier"].eq(tier).sum()), "revenue_gbp": float(customer.loc[customer["RFM_Tier"].eq(tier), "RevenueGBP"].sum())}
        for tier in ["Core", "Grow", "Re-engage"]
    ],
}
(REPORTS_DIR / "presentation_data.json").write_text(json.dumps(presentation_data, indent=2), encoding="utf-8")

manifest = []
for part in parts:
    manifest.append({"file": part.relative_to(ROOT).as_posix(), "bytes": part.stat().st_size, "sha256": hashlib.sha256(part.read_bytes()).hexdigest()})
(REPORTS_DIR / "source_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
print(json.dumps(quality, indent=2))
