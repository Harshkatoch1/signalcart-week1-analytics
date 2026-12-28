# Findings and interpretation

## Executive readout

SignalCart uses separate sales and customer denominators. The eligible positive-sales baseline is **£10.63m before returns** across **19,959 invoices**. Recorded cancellation, negative-quantity, and non-sales invoice adjustments are tracked in a separate table at **£927k absolute line value**. That number is an audit queue, not a customer-level return rate.

**Customer identity is the main blind spot.** 135,080 of 541,909 raw lines (24.9%) lack a customer ID. Those lines carry £1.744m, or 16.4%, of eligible positive sales. Keep them in company sales; leave them out of customer counts and RFM scores. The UCI catalogue marks the dataset as having no missing values, so this is a source-metadata discrepancy worth flagging.

**Repeat behavior is concentrated among identified buyers.** 2,845 of 4,338 identified customers (65.6%) made at least two distinct eligible orders. They generated 93.1% of identified-customer sales during this observed window. This is a historical count, not a retention rate or a measure of loyalty.

**Country concentration is high.** The UK accounts for 84.6% of eligible sales. The next four country values each contribute under 3%. Treat this as a market concentration fact, not evidence of the cause of sales.

**Monthly values need a period warning.** November 2011 is the largest complete month at £1.504m. December 2011 is observed through December 9 only and must not be compared with a full month. The data does not provide a full second December or enough annual cycles for a seasonal forecast.

## Specific investigation item

Invoice `581483` contains 80,995 units of stock code `23843` (`PAPER CRAFT , LITTLE BIRDIE`) valued at £168,469.60, or 1.58% of all eligible positive sales. It may represent a valid wholesale sale or a data issue. The pipeline retains it and puts it in view for a business owner to verify.

## Product view

The source does not supply a category field. The project ranks product codes and descriptions rather than manufacturing category labels from text. `DOT` and `POST` are marked as service-like codes based on their descriptions (`DOTCOM POSTAGE` and `POSTAGE`). This flag is narrow and should be reviewed before category reporting.

The top 10 stock codes account for 10.8% of eligible sales value. The most important issue is therefore not only SKU concentration; it is the absence of a trusted category map and the presence of one unusually large line.

## Recommended next actions

1. Ask the retailer or source owner to confirm invoice `581483` and the 80,995-unit quantity. Preserve the original row while the check is open.
2. Add an approved product-to-category lookup before making category-level claims.
3. Confirm how cancellation invoices match original invoices before calculating a return rate or net recognized revenue.
4. Keep missing-ID transactions in company totals and label the customer analysis as identified-customer-only.
5. Extend the data history and validate calendar coverage before attempting a forecast.

## Method note

Exact duplicate rows are removed once. Eligible positive sales require a nonblank invoice, stock code, date and country, a positive quantity, a positive unit price, and a numeric product invoice number. Cancellation, negative-quantity, and non-sales adjustment invoice lines are kept in the separate audit. In particular, the three `Adjust bad debt` records (invoice IDs `A563185` to `A563187`) are excluded from product sales even though the first record has a positive amount. Missing descriptions are labelled `Unknown description`. Missing customer IDs are preserved. All monetary values are in GBP.
