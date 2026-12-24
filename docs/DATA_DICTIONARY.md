# Data dictionary

## Source fields

The source file is one row per invoice line. Types below describe the cleaned representation used by this project.

| Field | Type | Meaning | Handling |
| --- | --- | --- | --- |
| `InvoiceNo` | Text | Invoice identifier. A leading `C` marks a cancellation in the UCI documentation. | Kept as text; cancellation lines go to `returns_audit.csv`. |
| `StockCode` | Text | Product or service code. | Kept as text because some codes contain letters. |
| `Description` | Text | Product or service description. | Trimmed; whitespace before commas is normalized; missing values become `Unknown description`. |
| `Quantity` | Whole number | Units on the invoice line. | Positive quantities form the sales baseline; negative quantities are adjustment candidates. |
| `InvoiceDate` | Date/time | When the invoice line was generated. | Parsed as local source timestamp; no timezone is supplied. |
| `UnitPrice` | Decimal | Price per unit in British pounds. | Lines at or below zero are excluded from the sales baseline and flagged in the audit. |
| `CustomerID` | Nullable whole number | Customer identifier. | Blank IDs remain blank; they are not imputed. |
| `Country` | Text | Country recorded for the customer. | Trimmed and kept as a country dimension. |

## Derived fields in `sales_clean.csv.gz`

| Field | Type | Meaning |
| --- | --- | --- |
| `LineRevenueGBP` | Decimal | `Quantity × UnitPrice`; positive sales value before returns. |
| `MonthStart` | Date | First day of the invoice month, used for monthly grouping. |
| `Year`, `MonthNumber`, `MonthName` | Integer/text | Calendar parts derived from `InvoiceDate`. |
| `DayOfWeek`, `Hour` | Text/integer | Local weekday and hour from the source timestamp. |
| `KnownCustomer` | Boolean | True when `CustomerID` is present. |

## Derived tables

- `returns_audit.csv`: deduplicated cancellation or negative-quantity lines with positive unit price, with signed and absolute line values.
- `monthly_kpis.csv`: eligible sales, invoices, units, known customers, line count, average order value, and a partial-month flag.
- `country_kpis.csv`: eligible revenue, orders, known customers, units, and share of eligible revenue by source country.
- `product_kpis.csv`: eligible sales by stock code and description. The codes `DOT` and `POST` are marked `ServiceLikeCode`; the source has no general category field.
- `customer_rfm.csv`: identified-customer recency in days, invoice frequency, monetary sales, quintile scores, combined score, and an exploratory tier.
- `invoice_kpis.csv`: invoice-level positive sales value, date, country, customer ID, and units.

## Grain and caveats

The original grain is an invoice line. `sales_clean.csv.gz` retains that grain in compressed CSV form. Order count uses distinct `InvoiceNo`; customer frequency counts distinct invoices, not rows. Anonymous sales remain in the sales totals but cannot be assigned to a customer segment. The source spans December 2010 to December 9, 2011, so December 2011 is partial.

The UCI catalogue page lists “Has Missing Values? No”, but the retrieved source rows contain 135,080 blank customer IDs and 1,454 blank descriptions. This project reports what appears in the file and keeps that metadata difference visible rather than silently imputing customer identities.
