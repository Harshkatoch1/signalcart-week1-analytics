# Power BI report kit

## Open the saved report

Open `SignalCart_Week1.pbix` in Power BI Desktop. It contains one report page and an imported table named `sales_clean` from the cleaned UCI Online Retail transactions.

The current page includes:

- Eligible sales before returns, shown as a total card.
- Total units, shown as an automatically rounded card.
- Country revenue in a horizontal bar chart.
- Revenue by month in a line chart. December 2011 is partial through December 9; see the project notes for this period caveat.
- Units by weekday in a column chart.

The page is a first-pass Week 1 prototype. The saved PBIX uses the cleaned sales table only; it does not yet load the separate returns audit or customer RFM table, build the star schema, or add the planned slicers. The source cleaning separates the three `Adjust bad debt` invoice lines from product sales, so the product baseline contains 524,877 rows with numeric invoice IDs.

## Advanced model kit

`FactSales.pq`, `FactReturns.pq`, and `CustomerRFM.pq` provide Power Query M for a fuller model. They use a placeholder `ProjectRoot`; update it to the extracted project folder before running the queries. `Model_and_measures.dax` and `Report_blueprint.md` describe the proposed dimensions, measures, and fuller report page. Those pieces are supplied for a next pass and are not all present in `SignalCart_Week1.pbix`.

`SignalCart_Theme.json` is the supplied theme file. Import it with **View → Browse for themes** if you want to apply the project palette to a rebuilt report.

## Data and measure notes

- `LineRevenueGBP` totals eligible positive sales before returns; it is not net revenue after returns.
- The current PBIX card rounds totals for display. The analysis tables and README contain the precise values.
- Country and weekday charts respond to cross-filter selections. The country visual can scroll through the countries.
- The separately supplied returns table is an adjustment audit, not a matched customer return rate.
