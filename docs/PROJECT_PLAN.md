# Project plan: SignalCart

## Business problem

Sales reporting can mislead a small online retailer when duplicate lines, cancellations, non-positive prices, missing customer IDs, bulk orders, and partial months are mixed into one total. The project first establishes a clear sales baseline, then describes customer and market concentration without treating data gaps as customer behavior.

## Decision question

Which sales and customer signals can a manager use now, and what must be validated before using them for planning?

## Five business questions

1. What is eligible sales value, order count, unit volume, and average order value by month?
2. Which countries account for the sales value, and how concentrated is the business in the UK?
3. How much eligible sales value has a known customer ID, and how does missing identity change the customer view?
4. Among identified buyers, how many have multiple invoices, and how is their sales value distributed across descriptive RFM tiers?
5. Which adjustment lines, extreme quantities, or service-like product codes need review before a category or forecast story is built?

## KPI rules

| KPI | Definition |
| --- | --- |
| Eligible sales before returns | Sum of `Quantity × UnitPrice` for positive-quantity, positive-price product lines after exact duplicate removal, excluding cancellation invoices and non-sales adjustment invoices. |
| Orders | Distinct invoice numbers among eligible sales lines. |
| Units | Sum of positive quantities in eligible sales lines. |
| Average order value | Eligible sales before returns divided by eligible invoice count. |
| Known customers | Distinct non-null `CustomerID` values in eligible sales lines. |
| Anonymous sales share | Eligible sales value on lines with blank `CustomerID` divided by all eligible sales value. |
| Multi-order customer | An identified customer with at least two distinct eligible invoice numbers during the observed period. |
| Recorded adjustment value | Sum of absolute `Quantity × UnitPrice` for deduplicated cancellation/negative-quantity lines with positive unit price and non-sales adjustment invoices. This is an audit measure, not a return rate. |
| RFM score | Quintile scores from recency (5 = most recent), invoice frequency, and monetary sales (5 = highest), using identified customers only. `Core` means a combined score of 12–15. |

## Data and scope

The source contains 541,909 invoice lines across eight fields, from 2010-12-01 to 2011-12-09. The last month is incomplete. The clean sales table keeps missing customer IDs so total sales remain visible. Customer summaries use identified IDs. Exact duplicate rows are removed once. Lines with non-positive price and cancellation/negative-quantity lines are kept in a separate quality view or excluded from the positive-sales baseline.

## Seven-day timeline

| Day | Work | Review output |
| --- | --- | --- |
| 1 | Frame the decision and define KPIs | This brief and an agreed denominator for each KPI |
| 2 | Acquire and profile the source | Source citation, row count, types, missingness, duplicates |
| 3 | Build the clean sales and adjustment tables | Reproducible pipeline, data dictionary, row-level audit |
| 4 | Explore time, country, SKU, and identified buyers | KPI tables and caveats for partial month and outliers |
| 5 | Design a Power BI report page | Power Query, measures, visual map, import-ready data |
| 6 | Review calculations and prepare the story | Editable presentation and quality checklist |
| 7 | Publish the repository and submit links | Public GitHub link, deployment link if available, and post draft |

## Next phase

Confirm the 80,995-unit invoice with a business owner, add an approved product-category lookup, check how cancellation invoices pair to original orders, and extend the time series before selecting any forecast. The current RFM tiers are descriptive quintiles, not approved marketing segments.
