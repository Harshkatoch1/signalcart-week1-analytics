from __future__ import annotations

import html
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports"
DATA = ROOT / "data" / "processed"
summary = json.loads((REPORTS / "analysis_summary.json").read_text(encoding="utf-8"))
monthly = pd.read_csv(DATA / "monthly_kpis.csv")
country = pd.read_csv(DATA / "country_kpis.csv").head(5)
products = pd.read_csv(DATA / "product_kpis.csv")
products = products.loc[~products["ServiceLikeCode"]].head(5)

NAVY = "#2F3F60"
TEAL = "#20B89A"
MINT = "#DDF4EF"
PALE = "#F3F6F9"
INK = "#31415E"
MUTED = "#697791"
AMBER = "#F2A63A"
WHITE = "#FFFFFF"
W, H = 1600, 1000
parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="SignalCart Power BI report page prototype">']

def rect(x, y, w, h, fill, rx=0, stroke="none", sw=0):
    parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')

def text(x, y, content, size=18, color=INK, weight=400, anchor="start"):
    parts.append(f'<text x="{x}" y="{y}" font-family="Arial, sans-serif" font-size="{size}" fill="{color}" font-weight="{weight}" text-anchor="{anchor}">{html.escape(str(content))}</text>')

def fmt_money(value, decimals=0):
    return f"£{value:,.{decimals}f}"

rect(0, 0, W, H, "#EAF0F4")
rect(0, 0, W, 92, NAVY)
rect(0, 89, W, 5, TEAL)
text(44, 43, "SIGNALCART", 18, "#75E0C9", 700)
text(44, 73, "Revenue reliability", 30, WHITE, 700)
text(1550, 40, "UCI ONLINE RETAIL", 15, WHITE, 700, "end")
text(1550, 68, "01 DEC 2010 – 09 DEC 2011  |  GBP", 14, "#C9D4E6", 400, "end")

cards = [
    ("SALES BEFORE RETURNS", fmt_money(summary["sales_revenue_before_returns_gbp"] / 1e6, 2) + "m", "Positive lines after stated exclusions"),
    ("ELIGIBLE INVOICES", f'{summary["sales_orders"]:,}', "Distinct invoice numbers"),
    ("IDENTIFIED CUSTOMERS", f'{summary["known_customers"]:,}', "Known IDs in eligible sales"),
    ("RECORDED ADJUSTMENTS", fmt_money(summary["return_adjustment_value_gbp_abs"] / 1000, 0) + "k", "Absolute value; audit view"),
]
for i, (label, value, desc) in enumerate(cards):
    x = 42 + i * 385
    rect(x, 116, 365, 126, WHITE, 16)
    rect(x, 116, 7, 126, TEAL if i < 3 else AMBER, 3)
    text(x + 24, 146, label, 13, MUTED, 700)
    text(x + 24, 194, value, 34, NAVY, 700)
    text(x + 24, 222, desc, 13, MUTED, 400)

# Monthly sales chart
rect(42, 262, 920, 386, WHITE, 18)
text(68, 301, "Monthly sales", 22, NAVY, 700)
text(68, 326, "Eligible positive sales before recorded returns  ·  £m", 14, MUTED)
chart_x, chart_y, chart_w, chart_h = 84, 356, 820, 210
max_val = float(monthly["RevenueGBP"].max()) / 1e6
for level in range(4):
    y = chart_y + chart_h - level * chart_h / 3
    parts.append(f'<line x1="{chart_x}" y1="{y:.1f}" x2="{chart_x + chart_w}" y2="{y:.1f}" stroke="#E3E9EF" stroke-width="1"/>')
    text(chart_x - 12, y + 5, f"{max_val * level / 3:.1f}", 12, MUTED, anchor="end")
bar_gap = 11
bar_w = (chart_w - bar_gap * (len(monthly) - 1)) / len(monthly)
for i, row in monthly.iterrows():
    val = float(row["RevenueGBP"]) / 1e6
    bh = (val / max_val) * chart_h
    x = chart_x + i * (bar_w + bar_gap)
    y = chart_y + chart_h - bh
    fill = AMBER if row["PeriodStatus"] == "Partial month" else TEAL
    rect(round(x, 1), round(y, 1), round(bar_w, 1), round(bh, 1), fill, 4)
    month_label = pd.to_datetime(row["MonthStart"]).strftime("%b")
    text(x + bar_w / 2, chart_y + chart_h + 22, month_label, 11, MUTED, anchor="middle")
text(chart_x + chart_w, chart_y + chart_h + 44, "Dec 2011 is partial through the 9th", 13, AMBER, 700, "end")

# Country chart
rect(982, 262, 576, 386, WHITE, 18)
text(1008, 301, "Where sales come from", 22, NAVY, 700)
text(1008, 326, "Share of eligible sales value", 14, MUTED)
max_share = float(country["RevenueSharePct"].max())
for i, row in country.reset_index(drop=True).iterrows():
    y = 368 + i * 48
    text(1008, y + 16, row["Country"], 15, INK, 600)
    rect(1155, y, 280, 22, "#EDF1F4", 11)
    rect(1155, y, max(5, 280 * float(row["RevenueSharePct"]) / max_share), 22, TEAL if i == 0 else "#83D9C8", 11)
    text(1532, y + 17, f'{row["RevenueSharePct"]:.1f}%', 15, NAVY, 700, "end")
text(1008, 616, "UK concentration is a portfolio exposure, not a growth driver.", 13, MUTED)

# Customer identity panel
rect(42, 670, 742, 282, WHITE, 18)
text(68, 710, "Customer signal", 22, NAVY, 700)
text(68, 736, "Identity missing on 24.9% of raw lines", 14, MUTED)
text(68, 788, "16.5%", 32, TEAL, 700)
text(68, 814, "of eligible sales value has no customer ID", 14, INK)
rect(68, 840, 670, 22, "#E7EDF1", 11)
rect(68, 840, 670 * summary["anonymous_revenue_share_pct"] / 100, 22, AMBER, 11)
text(68, 892, f'{summary["repeat_customers"]:,} of {summary["known_customers"]:,} identified buyers ordered at least twice', 15, INK, 600)
text(68, 921, f'{summary["repeat_customer_revenue_share_pct_of_identified"]:.1f}% of identified-customer sales came from multi-order buyers', 14, MUTED)

# Product and exception panel
rect(804, 670, 754, 282, WHITE, 18)
text(830, 710, "Product and data check", 22, NAVY, 700)
text(830, 736, "Top physical SKUs by sales value  ·  source has no category field", 14, MUTED)
max_product = float(products["RevenueGBP"].max())
for i, row in products.reset_index(drop=True).iterrows():
    y = 764 + i * 31
    label = f'{row["StockCode"]}  {str(row["Description"])[:24]}'
    text(830, y + 14, label, 12, INK, 600)
    rect(1100, y, 280, 16, "#EDF1F4", 8)
    rect(1100, y, 280 * float(row["RevenueGBP"]) / max_product, 16, TEAL, 8)
    text(1528, y + 13, fmt_money(float(row["RevenueGBP"]) / 1000, 0) + "k", 12, NAVY, 700, "end")
text(830, 932, "Review the 80,995-unit invoice (£168.5k) before forecasting.", 14, AMBER, 700)

parts.append('<text x="42" y="982" font-family="Arial, sans-serif" font-size="12" fill="#697791">Method: exact duplicates removed; positive quantity and price; cancellation lines excluded from sales. RFM uses identified buyers only.</text>')
parts.append("</svg>")

svg = "\n".join(parts)
(REPORTS / "dashboard_prototype.svg").write_text(svg, encoding="utf-8")
(REPORTS / "dashboard_prototype.html").write_text(
    "<!doctype html><html lang='en'><meta charset='utf-8'><title>SignalCart dashboard prototype</title>"
    "<meta name='viewport' content='width=device-width, initial-scale=1'>"
    "<style>body{margin:0;background:#eaf0f4;font-family:Arial,sans-serif}img{display:block;width:100%;height:auto;max-width:1600px;margin:auto}</style>"
    "<img src='dashboard_prototype.svg' alt='SignalCart Power BI report page prototype'></html>",
    encoding="utf-8",
)
print(REPORTS / "dashboard_prototype.svg")
