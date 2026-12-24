let
    // Change this to the full path of the extracted SignalCart_Week1 folder.
    ProjectRoot = "C:\SignalCart_Week1",
    Source = Csv.Document(File.Contents(ProjectRoot & "\data\processed\returns_audit.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Types = Table.TransformColumnTypes(Headers, {
        {"InvoiceNo", type text}, {"StockCode", type text}, {"Description", type text},
        {"Quantity", Int64.Type}, {"InvoiceDate", type datetime}, {"UnitPrice", Currency.Type},
        {"CustomerID", Int64.Type}, {"Country", type text}, {"LineValueGBP", Currency.Type},
        {"IsAdjustment", type logical}, {"AdjustmentValueGBP", Currency.Type}, {"AdjustmentReason", type text}
    }),
    AddDateKey = Table.AddColumn(Types, "InvoiceDateDate", each Date.From([InvoiceDate]), type date)
in
    AddDateKey
