# SignalCart: sales reliability & repeat growth

**Week 1 data analytics portfolio project** built around the UCI Online Retail transaction file. SignalCart answers a practical question: *which sales signals are ready for a business conversation, and which still need a data check?*

## What the data says

- **£10.63m** in eligible product sales before returns, from **19,959 invoices** and **5.57m units**.
- **24.9%** of raw invoice lines have no customer ID. Those lines represent **16.4%** of eligible sales value, so the sales baseline and the customer baseline need different denominators.
- Among **4,338 identified buyers**, **2,845 (65.6%)** placed at least two eligible orders. These buyers account for **93.1%** of identified-customer sales in the observed window.
- The United Kingdom contributes **84.6%** of eligible sales. The dataset has 38 country values.
- The largest complete month is November 2011 at **£1.50m**. December 2011 is only observed through December 9 and is labelled partial.
- One sales line records **80,995 units** of `PAPER CRAFT, LITTLE BIRDIE` for **£168,470** on one invoice. The pipeline keeps it and flags it for business validation.

These results are descriptive. They do not prove why sales changed, and the short history does not support a reliable seasonal forecast. “Repeat” means two or more invoices in this dataset window, not a customer loyalty score.

## Project deliverables

- Planning brief with the business problem, five questions, KPI rules, and a seven-day timeline.
- Full source data in three compressed parts, a data dictionary, and a reproducible Python pipeline.
- Quality audit, monthly/country/product/customer tables, and a data-backed dashboard prototype.
- A Power BI Desktop `.pbix` report plus Power Query M, DAX measures, field map, theme, and an advanced report blueprint.
- A static dashboard preview ready for GitHub Pages publication from the `docs/` folder.
- An editable presentation and a concise project description for the internship submission.

Open `powerbi/SignalCart_Week1.pbix` in Power BI Desktop for the one-page report. It contains country revenue, month-by-month revenue, weekday units, and total sales/units cards. The PBIX uses the cleaned sales table; it is a Week 1 prototype and does not include the separate RFM and returns tables or the full star-schema model described by the Power BI kit. `docs/index.html` and `docs/dashboard_prototype.svg` are a static public preview, not an interactive Power BI Service report. The editable slide deck is a narrative showcase with a designed report mockup, not a screenshot of the PBIX.

## Run the analysis

From this folder, install the small Python dependency set and run:

```powershell
py -m pip install -r requirements.txt
py src/build_analysis.py
py src/render_dashboard.py
```

The pipeline reads `data/raw/uci_online_retail_part*.csv.gz`, audits the input, and rebuilds the analysis tables under `data/processed/` and `reports/analysis_summary.json`. The second command rebuilds the SVG dashboard prototype.

## Main project files

```text
data/raw/                 Original UCI transaction rows, split into 3 gzip files
data/processed/           Eligible sales, returns audit, and analysis tables
docs/                     Project plan, data dictionary and live dashboard preview
notebooks/                Jupyter walkthrough for the first data check
powerbi/                  Saved PBIX, Power Query, DAX, theme and report blueprint
presentation/             Editable Week 1 deck and its builder source
reports/                  Findings, audit outputs and dashboard prototype
src/build_analysis.py     Reproducible cleaning and analysis pipeline
```

## Data source and credit

Chen, D. (2015). *Online Retail* [Dataset]. UCI Machine Learning Repository. DOI: [10.24432/C5BW33](https://doi.org/10.24432/C5BW33). The data covers a UK online retailer from December 1, 2010 through December 9, 2011. UCI lists the dataset under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The compressed input parts in this project are a copy of those source rows. `reports/source_manifest.json` records their sizes and SHA-256 hashes.

## Limits to keep visible

- The dataset has no product category. The prototype ranks product codes and descriptions; it does not invent a category taxonomy.
- Customer ID is missing for many lines. Sales totals retain anonymous lines, while customer analyses use known IDs only.
- Cancellation, negative-quantity, and non-sales invoice adjustments are shown separately. The `Adjust bad debt` records are not counted as product sales. The adjustment audit is not a customer-level return rate because the source does not provide a reliable original-order link for every adjustment.
- The date range has only one complete annual cycle and an incomplete December 2011. Forecasting is a next-phase task after stronger validation.

## Live links

- Public GitHub repository: https://github.com/Harshkatoch1/signalcart-week1-analytics
- Dashboard preview: https://harshkatoch1.github.io/signalcart-week1-analytics/

An 80–150 word description and a LinkedIn draft are in `docs/submission_copy.md`.
