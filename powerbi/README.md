# Power BI report kit

This folder supplies the Power Query, DAX, theme, field map, and build sequence for the Week 1 report prototype. The complete positive-sales fact table is compressed to keep the project easy to share. Power Query decompresses it when the model refreshes.

## Build the report in Power BI Desktop

1. Unzip the project folder and open Power BI Desktop.
2. Use **Get data → Blank query → Advanced Editor**. Paste the contents of `FactSales.pq` and change `ProjectRoot` to the extracted project folder path. Name the query `FactSales`.
3. Repeat with `FactReturns.pq`, updating the same path. Name the query `FactReturns`.
4. Repeat with `CustomerRFM.pq`, updating the same path. Name the query `CustomerRFM`.
5. Add the dimension and measure definitions from `Model_and_measures.dax`. Hide raw customer IDs after relationships are created.
6. Create one-to-many, single-direction relationships from each dimension to both applicable facts: `DimDate[Date]` to the date-only key, `DimCountry[Country]` to `Country`, `DimProduct[StockCode]` to `StockCode`, and `DimCustomer[CustomerID]` to nonblank customer keys. Relate `DimCustomer[CustomerID]` one-to-one to `CustomerRFM[CustomerID]`. Do not relate the two fact tables directly.
7. Mark `DimDate` as the date table. Sort `DimDate[MonthLabel]` by `DimDate[MonthStart]`. Turn off automatic date/time for the model.
8. Import `SignalCart_Theme.json` through **View → Browse for themes**.
9. Build the first report page using `Report_blueprint.md`. The screenshot prototype is `../reports/dashboard_prototype.svg`.

## Report page

- Four KPI cards: sales before returns, eligible invoices, identified customers, recorded adjustment value.
- Column chart: monthly eligible sales, with December 2011 labelled as partial.
- Bar chart: country share, sorted by revenue.
- Bar chart: top product codes by revenue. The source has no category field.
- Customer quality panel: anonymous sales share, multi-order customer count/share, and RFM tier summary.
- Slicers: date, country, product code. Keep customer analysis filtered to identified IDs.

## Reproducibility note

The supplied project includes a ready-to-import data file and query text. No `.pbix` or `.pbip` has been authored or validated in this workspace because Power BI Desktop is unavailable here. The slide deck and SVG are report prototypes, not screenshots from Power BI Desktop.
