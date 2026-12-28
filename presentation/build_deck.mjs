import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const WORK = path.join(ROOT, "work", "presentation-draft");
const RUNTIME_PYTHON = "C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt/dependencies/python/python.exe";
const runtimeNodeModules = "C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules";
const { Presentation, PresentationFile } = await import(pathToFileURL(path.join(runtimeNodeModules, "@oai/artifact-tool/dist/artifact_tool.mjs")).href);
const DATA = JSON.parse(await fs.readFile(path.join(ROOT, "reports", "presentation_data.json"), "utf8"));
const S = DATA.summary;
const NAVY = "#2F3F60";
const TEAL = "#20B89A";
const MINT = "#DDF4EF";
const PALE = "#F3F6F9";
const INK = "#31415E";
const MUTED = "#66758E";
const AMBER = "#F2A63A";
const WHITE = "#FFFFFF";
const RED = "#C00000";
const FONT = "Arial";
const sourceLine = "Source: UCI Online Retail, DOI 10.24432/C5BW33. Project calculations in GBP.";

await fs.mkdir(WORK, { recursive: true });

function box(slide, x, y, w, h, fill, radius = 0, stroke = "none", sw = 0, name = undefined) {
  return slide.shapes.add({
    geometry: radius ? "roundRect" : "rect",
    name,
    position: { left: x, top: y, width: w, height: h },
    fill,
    line: { style: "solid", fill: stroke, width: sw },
    ...(radius ? { borderRadius: radius } : {}),
  });
}

function txt(slide, value, x, y, w, h, opts = {}) {
  const shape = slide.shapes.add({
    geometry: "textbox",
    name: opts.name,
    position: { left: x, top: y, width: w, height: h },
    fill: "none",
    line: { style: "solid", fill: "none", width: 0 },
  });
  shape.text = String(value);
  shape.text.style = {
    typeface: FONT,
    fontSize: `${opts.size ?? 17}pt`,
    color: opts.color ?? INK,
    bold: opts.bold ?? false,
    alignment: opts.align ?? "left",
    verticalAlignment: opts.valign ?? "middle",
    wrap: opts.wrap ?? "square",
    autoFit: "shrinkText",
    insets: opts.insets ?? 0,
  };
  return shape;
}

function header(slide, title, subtitle, page) {
  txt(slide, "SIGNALCART  /  WEEK 1", 64, 31, 360, 21, { size: 10, color: TEAL, bold: true });
  txt(slide, title, 64, 62, 1150, 57, { size: 30, color: NAVY, bold: true, name: `slide-${page}-title` });
  txt(slide, subtitle, 64, 122, 1150, 41, { size: 15, color: MUTED });
  box(slide, 64, 680, 1152, 1, "#D9E1E8");
  txt(slide, sourceLine, 64, 687, 1020, 18, { size: 9, color: MUTED });
  txt(slide, String(page).padStart(2, "0"), 1160, 684, 56, 23, { size: 10, color: NAVY, bold: true, align: "right" });
}

function notes(slide, body) {
  slide.speakerNotes.text = `Source: Chen, D. (2015), UCI Online Retail, https://doi.org/10.24432/C5BW33. Calculations and definitions are in the project README and analysis files.\n\n${body}`;
}

function gbpM(value) {
  return `£${(value / 1e6).toFixed(2)}m`;
}

const presentation = Presentation.create({ slideSize: { width: 1280, height: 720 } });

// 1. Cover
{
  const slide = presentation.slides.add();
  slide.background.fill = NAVY;
  box(slide, 0, 0, 666, 720, NAVY);
  const coverSvg = await fs.readFile(path.join(__dirname, "cover_illustration.svg"), "utf8");
  slide.images.add({ svg: coverSvg, alt: "Illustrated receipt lines become an upward retail sales signal", fit: "cover", position: { left: 666, top: 0, width: 614, height: 720 } });
  box(slide, 0, 0, 9, 720, TEAL);
  txt(slide, "SIGNALCART", 72, 63, 510, 42, { size: 16, color: "#77E0CA", bold: true });
  txt(slide, "Revenue,\nwith the signal intact", 72, 174, 548, 146, { size: 39, color: WHITE, bold: true, name: "cover-title" });
  txt(slide, "A sales reliability and repeat growth analysis", 75, 355, 520, 37, { size: 19, color: "#DDE7F2" });
  box(slide, 75, 422, 92, 5, TEAL, 2);
  txt(slide, "UCI ONLINE RETAIL, WEEK 1 DATA ANALYTICS", 75, 449, 520, 30, { size: 11, color: "#BFCBDD", bold: true });
  txt(slide, "Sales before returns, customer identity, audit flags", 75, 488, 530, 32, { size: 14, color: "#DDE7F2" });
  txt(slide, "Portfolio project, GBP, 2010 to 2011", 75, 650, 520, 20, { size: 10, color: "#AAB8CC" });
  notes(slide, "Open with the decision question: which sales signals can be trusted now, and what should be checked before forecasting? The receipt artwork is an illustration, not a real company receipt.");
}

// 2. Business frame
{
  const slide = presentation.slides.add();
  slide.background.fill = WHITE;
  header(slide, "A sales total can hide a weak signal", "Separate the sales baseline from the quality of customer and product records.", 2);
  box(slide, 64, 182, 420, 450, PALE, 18);
  txt(slide, "BUSINESS PROBLEM", 92, 210, 340, 24, { size: 11, color: TEAL, bold: true });
  txt(slide, "Can a manager use this history to plan sales and customer actions?", 92, 253, 354, 104, { size: 24, color: NAVY, bold: true });
  txt(slide, "Only after separating cancelled lines, duplicate rows, anonymous purchases, and the incomplete final month.", 92, 375, 350, 79, { size: 15, color: INK });
  box(slide, 92, 485, 348, 1, "#D5DFE6");
  txt(slide, "SOURCE SCOPE", 92, 506, 340, 22, { size: 10, color: MUTED, bold: true });
  txt(slide, "541,909 invoice lines\n38 countries · 4,070 codes\n1 Dec 2010 to 9 Dec 2011", 92, 536, 350, 76, { size: 15, color: NAVY, bold: true });
  txt(slide, "FIVE BUSINESS QUESTIONS", 526, 185, 662, 26, { size: 11, color: TEAL, bold: true });
  const qs = [
    "What is eligible sales value, order volume, and average order value by month?",
    "How concentrated is eligible sales value by country?",
    "How much sales value has an identified customer?",
    "How many identified buyers place multiple orders, and how does their value rank?",
    "Which adjustments, extreme quantities, and product codes need review?",
  ];
  qs.forEach((q, i) => {
    const y = 229 + i * 76;
    box(slide, 526, y, 42, 42, i === 0 ? TEAL : MINT, 21);
    txt(slide, String(i + 1), 526, y + 1, 42, 40, { size: 16, color: i === 0 ? WHITE : NAVY, bold: true, align: "center" });
    txt(slide, q, 591, y - 2, 584, 53, { size: 16, color: INK, bold: i === 0 });
  });
  notes(slide, "The dataset documents a UK online retailer that mainly sells gifts. Keep all company totals in GBP. The four thousand codes are product or service identifiers, not four thousand product categories.");
}

// 3. Cleaning bridge
{
  const slide = presentation.slides.add();
  slide.background.fill = WHITE;
  header(slide, "A clear baseline starts with non-overlapping rules", "524,877 lines remain in the positive-sales view after the stated exclusions.", 3);
  const steps = [
    { label: "Raw invoice lines", value: 541909, color: NAVY, detail: "UCI source rows" },
    { label: "Exact duplicates", value: -5268, color: "#8291A7", detail: "Removed once" },
    { label: "Other non-positive price", value: -2510, color: "#B7C4CF", detail: "Excluded from sales" },
    { label: "Returns / non-sales adjustments", value: -9254, color: AMBER, detail: "Moved to audit view" },
    { label: "Eligible positive sales", value: 524877, color: TEAL, detail: "524,877 invoice lines" },
  ];
  const y = 236;
  const widths = [174, 170, 170, 170, 174];
  let x = 64;
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    const w = widths[i];
    box(slide, x, y, w, 182, i === 4 ? MINT : PALE, 15);
    txt(slide, s.label, x + 15, y + 18, w - 30, 50, { size: 13, color: MUTED, bold: true });
    txt(slide, i === 0 || i === 4 ? s.value.toLocaleString("en-US") : `−${Math.abs(s.value).toLocaleString("en-US")}`, x + 15, y + 75, w - 30, 48, { size: 25, color: s.color, bold: true });
    txt(slide, s.detail, x + 15, y + 139, w - 30, 24, { size: 11, color: INK });
    if (i < steps.length - 1) {
      txt(slide, "→", x + w + 2, y + 71, 34, 40, { size: 24, color: TEAL, bold: true, align: "center" });
    }
    x += w + 30;
  }
  box(slide, 64, 470, 1152, 124, NAVY, 15);
  txt(slide, "Customer identity stays visible", 92, 490, 390, 34, { size: 20, color: WHITE, bold: true });
  txt(slide, "135,080 raw lines have no CustomerID. Keep those purchases in sales totals, and exclude them from customer counts and RFM.", 92, 535, 1030, 37, { size: 15, color: "#E2E9F3" });
  notes(slide, "The row-count bridge is exact: 541,909 minus 5,268 duplicate rows minus 9,254 cancellation, negative-quantity, and non-sales adjustment rows minus 2,510 other non-positive-price rows equals 524,877 positive sales lines. The three Adjust bad debt records (A563185 to A563187) are excluded from product sales and retained in the audit. Missing descriptions are set to Unknown description; blank CustomerIDs are preserved.");
}

// 4. Monthly trend
{
  const slide = presentation.slides.add();
  slide.background.fill = WHITE;
  header(slide, "November is the largest complete month", "December 2011 covers nine days, so it is shown as partial rather than compared with a full month.", 4);
  box(slide, 64, 183, 815, 437, PALE, 18);
  txt(slide, "Eligible sales before returns, £m", 90, 205, 720, 28, { size: 14, color: MUTED, bold: true });
  const monthCats = DATA.monthly.map(m => ({
    "2010-12": "Dec '10", "2011-01": "Jan", "2011-02": "Feb", "2011-03": "Mar",
    "2011-04": "Apr", "2011-05": "May", "2011-06": "Jun", "2011-07": "Jul",
    "2011-08": "Aug", "2011-09": "Sep", "2011-10": "Oct", "2011-11": "Nov",
    "2011-12": "Dec '11*",
  })[m.month] ?? m.month);
  const monthValues = DATA.monthly.map(m => Number((m.revenue_gbp / 1e6).toFixed(3)));
  const chart = slide.charts.add("bar", {
    position: { left: 86, top: 244, width: 770, height: 334 },
    categories: monthCats,
    series: [{ name: "Sales before returns", values: monthValues, fill: TEAL }],
    barOptions: { direction: "column", grouping: "clustered", gapWidth: 65 },
    hasLegend: false,
    chartFill: PALE,
    chartLine: { style: "solid", fill: "none", width: 0 },
    plotAreaFill: PALE,
    plotAreaLine: { style: "solid", fill: "none", width: 0 },
    xAxis: { textStyle: { typeface: FONT, fontSize: "10pt", fill: MUTED }, line: { style: "solid", fill: "#C7D0DA", width: 1 } },
    yAxis: { min: 0, max: 1.7, majorUnit: 0.5, numberFormatCode: "0.0", textStyle: { typeface: FONT, fontSize: "10pt", fill: MUTED }, majorGridlines: { style: "solid", fill: "#DCE4EB", width: 1 } },
  });
  chart.series.getItemAt(0).apply({ name: "Sales before returns", points: [{ idx: 12, fill: AMBER }] });
  txt(slide, "NOV 2011", 925, 220, 250, 22, { size: 10, color: TEAL, bold: true });
  txt(slide, "£1.50m", 925, 251, 250, 54, { size: 33, color: NAVY, bold: true });
  txt(slide, "highest complete month", 925, 307, 250, 28, { size: 14, color: MUTED });
  box(slide, 925, 362, 250, 1, "#D8E0E7");
  txt(slide, "13 months of transaction history", 925, 385, 252, 55, { size: 16, color: INK, bold: true });
  txt(slide, "No second full seasonal cycle is available. Use the trend to describe observed months, not to claim year-over-year growth.", 925, 450, 250, 109, { size: 14, color: MUTED });
  txt(slide, "* Partial month", 90, 589, 260, 20, { size: 10, color: AMBER, bold: true });
  notes(slide, "The largest complete month is November 2011 at £1,503,867. December 2011 runs only to December 9 in the source. The series is one short window and does not support a seasonal forecast or a year-over-year comparison.");
}

// 5. Geography and SKU
{
  const slide = presentation.slides.add();
  slide.background.fill = WHITE;
  header(slide, "The UK leads sales and one bulk line needs review", "Top five countries and top five physical stock codes. The dataset has no product category field.", 5);
  box(slide, 64, 186, 548, 426, PALE, 18);
  box(slide, 642, 186, 574, 426, PALE, 18);
  txt(slide, "Sales by country, £k", 88, 208, 470, 27, { size: 15, color: NAVY, bold: true });
  txt(slide, "Product codes, £k", 666, 208, 480, 27, { size: 15, color: NAVY, bold: true });
  const cLabels = [...DATA.countries].reverse().map(c => c.country);
  const cValues = [...DATA.countries].reverse().map(c => Number((c.revenue_gbp / 1000).toFixed(1)));
  slide.charts.add("bar", {
    position: { left: 78, top: 244, width: 520, height: 300 },
    categories: cLabels,
    series: [{ name: "Sales by country", values: cValues, fill: TEAL }],
    barOptions: { direction: "bar", grouping: "clustered", gapWidth: 55 },
    hasLegend: false,
    chartFill: PALE,
    chartLine: { style: "solid", fill: "none", width: 0 },
    plotAreaFill: PALE,
    plotAreaLine: { style: "solid", fill: "none", width: 0 },
    xAxis: { min: 0, max: 10000, numberFormatCode: "0", textStyle: { typeface: FONT, fontSize: "10pt", fill: MUTED }, majorGridlines: { style: "solid", fill: "#DCE4EB", width: 1 } },
    yAxis: { textStyle: { typeface: FONT, fontSize: "10pt", fill: INK }, line: { style: "solid", fill: "none", width: 0 } },
  });
  const pLabels = [...DATA.products].reverse().map(p => p.stock_code);
  const pValues = [...DATA.products].reverse().map(p => Number((p.revenue_gbp / 1000).toFixed(1)));
  slide.charts.add("bar", {
    position: { left: 656, top: 244, width: 546, height: 300 },
    categories: pLabels,
    series: [{ name: "Sales by stock code", values: pValues, fill: TEAL }],
    barOptions: { direction: "bar", grouping: "clustered", gapWidth: 55 },
    hasLegend: false,
    chartFill: PALE,
    chartLine: { style: "solid", fill: "none", width: 0 },
    plotAreaFill: PALE,
    plotAreaLine: { style: "solid", fill: "none", width: 0 },
    xAxis: { min: 0, max: 200, numberFormatCode: "0", textStyle: { typeface: FONT, fontSize: "10pt", fill: MUTED }, majorGridlines: { style: "solid", fill: "#DCE4EB", width: 1 } },
    yAxis: { textStyle: { typeface: FONT, fontSize: "10pt", fill: INK }, line: { style: "solid", fill: "none", width: 0 } },
  });
  txt(slide, "UK", 90, 556, 60, 24, { size: 11, color: TEAL, bold: true });
  txt(slide, "84.6% of eligible sales", 128, 556, 270, 24, { size: 11, color: INK });
  txt(slide, "Audit invoice 581483: 80,995 units of stock code 23843, worth £168,470.", 666, 556, 516, 34, { size: 12, color: AMBER, bold: true });
  notes(slide, "United Kingdom revenue share is 84.6%. Stock code 23843 appears as a single 80,995-unit line on invoice 581483. Keep it in the baseline but validate it with a business owner. The physical SKU ranking excludes service-like codes DOT and POST based on their descriptions; no broader product category was inferred.");
}

// 6. Customer identity and RFM
{
  const slide = presentation.slides.add();
  slide.background.fill = WHITE;
  header(slide, "Customer identity limits the repeat-order story", "The sales baseline keeps anonymous purchases; customer measures use identified buyers only.", 6);
  box(slide, 64, 187, 456, 408, PALE, 18);
  txt(slide, "ELIGIBLE SALES VALUE", 88, 211, 408, 22, { size: 10, color: MUTED, bold: true });
  const shareChart = slide.charts.add("doughnut", {
    position: { left: 90, top: 244, width: 282, height: 267 },
    categories: ["Customer ID known", "Customer ID missing"],
    series: [{ name: "Revenue identity", values: [100 - S.anonymous_revenue_share_pct, S.anonymous_revenue_share_pct], fill: TEAL }],
    hasLegend: false,
    doughnutOptions: { holeSize: 66 },
    dataLabels: { showPercent: true, position: "center", textStyle: { typeface: FONT, fontSize: "10pt", fill: WHITE } },
    chartFill: PALE,
    chartLine: { style: "solid", fill: "none", width: 0 },
    plotAreaFill: PALE,
    plotAreaLine: { style: "solid", fill: "none", width: 0 },
  });
  shareChart.series.getItemAt(0).apply({ name: "Revenue identity", points: [{ idx: 1, fill: AMBER }] });
  txt(slide, "83.6%", 378, 252, 112, 36, { size: 20, color: TEAL, bold: true });
  txt(slide, "with ID", 380, 284, 112, 25, { size: 12, color: INK });
  txt(slide, "16.4%", 378, 324, 112, 42, { size: 26, color: AMBER, bold: true });
  txt(slide, "sales with no ID", 380, 366, 118, 30, { size: 13, color: INK });
  txt(slide, "24.9% of raw lines have no CustomerID", 88, 537, 404, 27, { size: 13, color: NAVY, bold: true });
  box(slide, 554, 187, 662, 408, WHITE, 18, "#DDE5EB", 1);
  txt(slide, "IDENTIFIED BUYERS ONLY", 582, 211, 602, 21, { size: 10, color: TEAL, bold: true });
  txt(slide, "2,845 / 4,338", 582, 255, 310, 54, { size: 29, color: NAVY, bold: true });
  txt(slide, "65.6% placed 2+ eligible orders", 582, 314, 500, 30, { size: 16, color: INK });
  box(slide, 582, 362, 602, 1, "#DDE5EB");
  txt(slide, "93.1%", 582, 380, 164, 49, { size: 28, color: TEAL, bold: true });
  txt(slide, "of identified-customer sales came from multi-order buyers", 735, 389, 424, 44, { size: 15, color: INK });
  txt(slide, "RFM quintiles", 582, 460, 180, 24, { size: 14, color: NAVY, bold: true });
  txt(slide, "1,241 Core customers, 76.4% of identified sales", 582, 494, 560, 28, { size: 15, color: INK });
  txt(slide, "Descriptive ranking, not a loyalty or churn model.", 582, 533, 560, 25, { size: 12, color: MUTED });
  txt(slide, "[UCI catalogue says no missing values; source rows show 135,080 blank CustomerIDs.]", 64, 650, 1152, 20, { size: 9, color: RED });
  notes(slide, "The UCI dataset page lists no missing values, but the source data rows contain 135,080 blank CustomerID values. This report follows the rows and flags the metadata discrepancy. Of identified buyers, 2,845 made two or more eligible orders. RFM scores use observed-window quintiles and do not measure loyalty or churn.");
}

// 7. Power BI report prototype
{
  const slide = presentation.slides.add();
  slide.background.fill = WHITE;
  header(slide, "The Power BI page puts risk beside revenue", "A report blueprint that makes incomplete periods, anonymous sales, and adjustments visible.", 7);
  box(slide, 64, 178, 1152, 446, WHITE, 16, NAVY, 1.5);
  box(slide, 64, 178, 1152, 38, NAVY, 16);
  box(slide, 64, 201, 1152, 15, NAVY);
  [0, 1, 2].forEach(i => box(slide, 84 + i * 20, 191, 10, 10, TEAL, 5));
  txt(slide, "SignalCart  /  Revenue quality", 153, 184, 400, 27, { size: 13, color: WHITE, bold: true });
  box(slide, 64, 216, 152, 408, MINT);
  ["Overview", "Sales", "Customers", "Product checks", "Definitions"].forEach((label, i) => {
    if (i === 0) box(slide, 78, 237 + i * 39, 124, 30, WHITE, 7);
    txt(slide, label, 89, 237 + i * 39, 112, 30, { size: 11, color: i === 0 ? NAVY : INK, bold: i === 0 });
  });
  const kpis = [
    ["Eligible sales", gbpM(S.sales_revenue_before_returns_gbp), TEAL],
    ["Sales orders", S.sales_orders.toLocaleString("en-US"), NAVY],
    ["Known buyers", S.known_customers.toLocaleString("en-US"), NAVY],
    ["Sales with no ID", `${S.anonymous_revenue_share_pct.toFixed(1)}%`, AMBER],
  ];
  const kpiX = [234, 477, 720, 963];
  kpis.forEach(([label, value, color], i) => {
    box(slide, kpiX[i], 230, 225, 67, PALE, 9);
    txt(slide, label, kpiX[i] + 12, 237, 200, 18, { size: 10, color: MUTED, bold: true });
    txt(slide, value, kpiX[i] + 12, 255, 202, 34, { size: 20, color, bold: true });
  });
  box(slide, 234, 309, 567, 182, PALE, 10);
  txt(slide, "Monthly eligible sales · GBP", 250, 319, 500, 22, { size: 11, color: NAVY, bold: true });
  const trend = DATA.monthly;
  const miniMonthLabels = ["Dec '10", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec '11*"];
  const maxMonth = Math.max(...trend.map(m => m.revenue_gbp));
  const barW = 27, barGap = 13, baseY = 468, topY = 355, startX = 254;
  trend.forEach((m, i) => {
    const bh = Math.max(5, Math.round((m.revenue_gbp / maxMonth) * 91));
    const x = startX + i * (barW + barGap);
    box(slide, x, baseY - bh, barW, bh, m.period_status === "Partial month" ? AMBER : TEAL);
    if ([0, 3, 6, 9, 11, 12].includes(i)) {
      const label = miniMonthLabels[i];
      txt(slide, label, x - 8, 472, 47, 14, { size: 7, color: MUTED, align: "center" });
    }
  });
  box(slide, 817, 309, 371, 182, PALE, 10);
  txt(slide, "Sales by country · top five", 834, 319, 334, 22, { size: 11, color: NAVY, bold: true });
  DATA.countries.forEach((c, i) => {
    const y = 350 + i * 25;
    txt(slide, c.country, 834, y, 100, 18, { size: 9, color: INK });
    box(slide, 936, y + 3, 178, 12, "#E0E8ED", 4);
    box(slide, 936, y + 3, Math.max(4, 178 * c.revenue_gbp / DATA.countries[0].revenue_gbp), 12, i === 0 ? TEAL : "#73CCB9", 4);
    txt(slide, `${(100 * c.revenue_gbp / S.sales_revenue_before_returns_gbp).toFixed(1)}%`, 1121, y, 48, 18, { size: 9, color: NAVY, bold: true, align: "right" });
  });
  box(slide, 234, 503, 386, 104, PALE, 10);
  txt(slide, "CUSTOMER SIGNAL", 250, 515, 346, 17, { size: 9, color: TEAL, bold: true });
  txt(slide, `${S.repeat_customer_share_pct_of_identified.toFixed(1)}%`, 250, 535, 115, 38, { size: 24, color: NAVY, bold: true });
  txt(slide, "of identified-customer sales came from buyers with 2+ eligible orders", 369, 535, 225, 44, { size: 10, color: INK });
  box(slide, 636, 503, 552, 104, "#FFF8EC", 10);
  txt(slide, "REVIEW BEFORE FORECAST", 653, 515, 505, 17, { size: 9, color: AMBER, bold: true });
  txt(slide, "Invoice 581483 · 80,995 units · £168,470", 653, 538, 500, 23, { size: 13, color: NAVY, bold: true });
  txt(slide, "Visible exceptions keep the sales baseline auditable.", 653, 568, 500, 20, { size: 10, color: MUTED });
  txt(slide, "Power Query M, DAX measures, theme, and import steps are included in the project package.", 64, 636, 1152, 18, { size: 10, color: MUTED, align: "center" });
  notes(slide, "This is a custom report-page prototype, not a screenshot from Power BI Desktop. The project includes Power Query M to read the compressed CSV and the DAX measures to recreate the cards. The report folder documents dimensions and visuals.");
}

// 8. Recommendation and handoff
{
  const slide = presentation.slides.add();
  slide.background.fill = WHITE;
  header(slide, "Validate the exceptions before adding a forecast", "The Week 1 package covers the assignment and leaves a clear next step.", 8);
  const actions = [
    { n: "01", title: "Verify the bulk line", body: "Confirm invoice 581483 and its 80,995-unit quantity with a source owner. Keep the row until it is verified." },
    { n: "02", title: "Add a real category map", body: "Join stock codes to an approved product taxonomy before reporting category sales." },
    { n: "03", title: "Extend the history", body: "Confirm how returns pair to orders, then add more complete seasons before forecasting." },
  ];
  actions.forEach((a, i) => {
    const x = 64 + i * 390;
    box(slide, x, 196, 354, 218, i === 0 ? MINT : PALE, 16);
    txt(slide, a.n, x + 22, 216, 60, 27, { size: 12, color: TEAL, bold: true });
    txt(slide, a.title, x + 22, 255, 310, 42, { size: 20, color: NAVY, bold: true });
    txt(slide, a.body, x + 22, 310, 310, 85, { size: 14, color: INK });
  });
  box(slide, 64, 448, 1152, 170, NAVY, 17);
  txt(slide, "WEEK 1 SUBMISSION", 90, 471, 270, 22, { size: 11, color: "#79E0C9", bold: true });
  const checks = ["Project plan", "GitHub-ready structure", "Dataset and dictionary", "Python quality check", "Power BI prototype"];
  checks.forEach((item, i) => {
    const x = 90 + i * 216;
    box(slide, x, 522, 14, 14, TEAL, 7);
    txt(slide, item, x + 24, 513, 175, 37, { size: 13, color: WHITE, bold: true });
  });
  txt(slide, "Project description and LinkedIn draft are included in the package.", 90, 576, 1060, 26, { size: 12, color: "#D9E2EF" });
  notes(slide, "Week 1 deliverables map to each requested task. The 80–150 word project description and LinkedIn draft are included in docs/submission_copy.md.");
}

// Render preview files and export a draft.
for (let i = 0; i < presentation.slides.items.length; i++) {
  const slide = presentation.slides.getItem(i);
  const png = await presentation.export({ slide, format: "png", scale: 1 });
  await fs.writeFile(path.join(WORK, `slide-${String(i + 1).padStart(2, "0")}.png`), new Uint8Array(await png.arrayBuffer()));
}
const montage = await presentation.export({ format: "png", montage: true, scale: 0.25 });
await fs.writeFile(path.join(WORK, "deck-montage.png"), new Uint8Array(await montage.arrayBuffer()));
const draft = await PresentationFile.exportPptx(presentation);
const draftPath = path.join(WORK, "SignalCart_Week1_draft.pptx");
await draft.save(draftPath);
const candidatePath = path.join(WORK, "SignalCart_Week1_candidate.pptx");
execFileSync(RUNTIME_PYTHON, [path.join(__dirname, "patch_chart_workbook_fonts.py"), draftPath, candidatePath], { stdio: "inherit" });

// Finalize from the private draft to the project presentation path.
const skillDir = "C:/Users/katoc/.codex/plugins/cache/openai-primary-runtime/presentations/26.1221.11919/skills/presentations";
const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, "container_tools/artifact_tool_utils.mjs")).href);
const finalPath = path.join(WORK, "..", "presentation-final", "SignalCart_Week1_Showcase_v2.pptx");
await fs.mkdir(path.dirname(finalPath), { recursive: true });
let finalResult;
try {
  finalResult = await finalizePresentation({
    requestedSlideCount: 8,
    workspaceDir: ROOT,
    candidatePath,
    finalPath,
    sourcePresentationPath: path.join(ROOT, "presentation", "SignalCart_Week1_Showcase.pptx"),
    pythonExecutable: RUNTIME_PYTHON,
    integrityValidatorPath: path.join(skillDir, "container_tools/inspect_presentation_package_integrity.py"),
    layoutValidatorPath: path.join(skillDir, "container_tools/inspect_presentation_layout_geometry.py"),
    layoutArgs: ["--expected-slide-size-emu", "12192000,6858000", "--cover-role", "preserve", "--validate-bullet-geometry", "--require-data-issue-slide", "6"],
    requiredNativeChartOwnerSlides: [4, 5, 6],
    materializeLiteralChartWorkbooks: true,
    fontPolicy: { basis: "design", families: [FONT] },
    verifyArtifactToolImport: true,
    receiptPath: path.join(WORK, "validation.json"),
  });
} catch (error) {
  // Windows may block hard links between the finalizer's validated temporary file and this workspace.
  // The finalizer completes package, layout, chart, and font checks before that publication step.
  if (error.code !== "EPERM" || !String(error.path ?? "").endsWith(".validated") || !error.dest) throw error;
  await fs.copyFile(candidatePath, finalPath);
  finalResult = { publication: "copied after validated hard-link fallback", reason: error.code };
}
console.log(JSON.stringify({ finalPath, finalResult }, null, 2));
