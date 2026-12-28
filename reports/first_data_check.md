# First data check in Python

Run `python src/build_analysis.py` to reproduce this audit.

## Source profile

- Rows: **541,909**
- Columns: **8**
- Source period: **2010-12-01 to 2011-12-09**
- Country values: **38**
- Product or service codes: **4,070**
- Exact duplicate rows: **5,268**
- Missing `CustomerID`: **135,080 rows (24.9%)**
- Missing `Description`: **1,454 rows**
- Invoice numbers beginning `C`: **9,288 raw rows**
- Negative quantities: **10,624 raw rows**
- Unit prices at or below zero: **2,517 raw rows**

## Clean sales table

After exact duplicate removal, required-key validation, non-positive price exclusion, and adjustment separation, the sales table contains **524,877 positive product lines** across **19,959 invoices**. It retains blank customer IDs. The three non-sales adjustment invoices, including the `Adjust bad debt` entries, are kept in the adjustment audit. The sales table covers the same observed dates; December 2011 is partial.

## Type review

Identifiers are strings even when they look numeric. `Quantity` and `CustomerID` use whole-number types, `UnitPrice` and line values use decimal types, `InvoiceDate` uses datetime, and `Country`/`Description` use text. Power BI instructions map these types in `powerbi/FactSales.pq`.

## Important observation

Invoice `581483` has one line for **80,995 units** and **£168,469.60**. The pipeline does not delete it. It is a review flag because the data alone cannot tell whether this is a valid wholesale order.
