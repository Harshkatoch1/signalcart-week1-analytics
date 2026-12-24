let
    // Change this to the full path of the extracted SignalCart_Week1 folder.
    ProjectRoot = "C:\SignalCart_Week1",
    CompressedFile = File.Contents(ProjectRoot & "\data\processed\sales_clean.csv.gz"),
    Decompressed = Binary.Decompress(CompressedFile, Compression.GZip),
    CsvRows = Csv.Document(Decompressed, [Delimiter=",", Columns=16, Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(CsvRows, [PromoteAllScalars=true]),
    Types = Table.TransformColumnTypes(Headers, {
        {"InvoiceNo", type text}, {"StockCode", type text}, {"Description", type text},
        {"Quantity", Int64.Type}, {"InvoiceDate", type datetime}, {"UnitPrice", Currency.Type},
        {"CustomerID", Int64.Type}, {"Country", type text}, {"LineRevenueGBP", Currency.Type},
        {"MonthStart", type date}, {"Year", Int64.Type}, {"MonthNumber", Int64.Type},
        {"MonthName", type text}, {"DayOfWeek", type text}, {"Hour", Int64.Type}, {"KnownCustomer", type logical}
    }),
    AddDateKey = Table.AddColumn(Types, "InvoiceDateDate", each Date.From([InvoiceDate]), type date)
in
    AddDateKey
