let
    // Change this to the full path of the extracted SignalCart_Week1 folder.
    ProjectRoot = "C:\SignalCart_Week1",
    Source = Csv.Document(File.Contents(ProjectRoot & "\data\processed\customer_rfm.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Types = Table.TransformColumnTypes(Headers, {
        {"CustomerID", Int64.Type}, {"RevenueGBP", Currency.Type}, {"Orders", Int64.Type},
        {"Units", Int64.Type}, {"FirstOrder", type datetime}, {"LastOrder", type datetime},
        {"Country", type text}, {"RecencyDays", Int64.Type}, {"FrequencyOrders", Int64.Type},
        {"MonetaryGBP", Currency.Type}, {"FirstPurchaseMonth", type date},
        {"R_Score", Int64.Type}, {"F_Score", Int64.Type}, {"M_Score", Int64.Type},
        {"RFM_Score", Int64.Type}, {"RFM_Tier", type text}
    })
in
    Types
