# Report page blueprint

## Page title

**Revenue reliability**

Subtitle: `UCI Online Retail | 1 Dec 2010–9 Dec 2011 | GBP | December 2011 partial`

## Layout and interactions

| Area | Visual | Fields or measure | Reader question |
| --- | --- | --- | --- |
| Top row | Four cards | Sales Before Returns, Eligible Invoices, Identified Customers, Recorded Adjustment Value | What is the size of the baseline and the adjustment queue? |
| Main left | Column chart | DimDate[MonthStart], Sales Before Returns | Which months are largest? Is the final month complete? |
| Main right | Horizontal bars | DimCountry[Country], Sales Before Returns | How concentrated is eligible sales value by country? |
| Bottom left | Customer panel | Anonymous Sales Share, Multi-order Customers, Multi-order Sales Share of Identified | How much customer behavior is observable? |
| Bottom right | Horizontal bars | DimProduct[StockCode], Sales Before Returns | Which SKUs lead? The source does not contain product categories. |
| Slicers | Date, country, SKU | Shared dimensions | How does the mix change across the selected slice? |

Do not let an unfiltered `FactReturns` value inherit a misleading sales denominator. Label the adjustment value as a separate audit measure. Keep all page titles and labels in GBP. Use `MonthStart` as the axis and mark December 2011 partial in the subtitle or an annotation.
