# Submission copy

## Project description (127 words)

SignalCart is a sales reliability and repeat growth analysis using the UCI Online Retail transaction dataset. I audited 541,909 invoice lines, removed exact duplicates, separated cancellations, non-positive prices, and non-sales adjustment invoices, and kept anonymous sales in the business total while limiting customer analysis to identified buyers. The project reports £10.63 million in eligible product sales before returns across 19,959 invoices. It finds that 24.9% of raw lines lack a customer ID, the UK contributes 84.6% of sales, and 2,845 identified buyers placed multiple orders. A single 80,995-unit invoice is flagged for review rather than removed. The package includes a Python pipeline, a Power BI Desktop report with country, monthly, and weekday views, a data dictionary, and an editable presentation.

## LinkedIn draft

I built SignalCart, a Week 1 sales analytics project using the UCI Online Retail dataset. The goal was to make the sales story easier to trust before building a forecast. I audited duplicates, cancellation lines, non-positive prices, missing customer IDs, and one extreme bulk invoice. The analysis keeps anonymous purchases in the sales baseline but separates them from customer retention measures. It surfaces UK concentration, repeat-order behavior among identified buyers, and the incomplete December 2011 period. I built a Power BI Desktop page with country revenue, a monthly trend, weekday units, and KPI cards. The package also includes the Python pipeline and an editable presentation. Next, I’d validate the bulk order and add a product category map before forecasting. #DataAnalytics #PowerBI #Python

## Links to fill after publication

- GitHub repository: https://github.com/Harshkatoch1/signalcart-week1-analytics
- Deployment: https://harshkatoch1.github.io/signalcart-week1-analytics/
- LinkedIn post: not published
- Tech stack: Python, pandas, Power BI Desktop, Power Query M, DAX, Git, GitHub Pages
