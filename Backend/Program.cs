using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Globalization;
using System.Text.RegularExpressions;
using Microsoft.Data.SqlClient;

var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration.GetConnectionString("Finora")
    ?? throw new InvalidOperationException("ConnectionStrings:Finora is not configured.");
var allowedOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>()
    ?? ["null", "http://localhost:5500", "http://127.0.0.1:5500"];

var allowedOriginSet = new HashSet<string>(allowedOrigins, StringComparer.OrdinalIgnoreCase);
builder.Services.AddCors(options => options.AddPolicy("FinoraFrontend", policy =>
    policy.SetIsOriginAllowed(origin => allowedOriginSet.Contains(origin))
        .AllowAnyHeader()
        .AllowAnyMethod()));

var app = builder.Build();
app.UseCors("FinoraFrontend");

app.MapGet("/", () => Results.Ok(new
{
    name = "Finora API",
    version = "1.0.0",
    endpoints = new[]
    {
        "GET /api/v1/health",
        "GET /api/v1/health/ready",
        "GET, POST /api/v1/companies",
        "GET, POST /api/v1/clients",
        "GET, POST /api/v1/products",
        "GET /api/v1/invoices",
        "GET /api/v1/invoices/{id}",
        "POST /api/v1/invoices"
    }
}));

var api = app.MapGroup("/api/v1");

api.MapGet("/health", () => Results.Ok(new { status = "ok", service = "finora-api" }));

api.MapGet("/health/ready", async (ILogger<Program> logger) =>
{
    try
    {
        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync();
        await using var command = new SqlCommand("SELECT 1;", connection);
        await command.ExecuteScalarAsync();
        return Results.Ok(new { status = "ready", database = GetDatabaseName(connectionString) });
    }
    catch (SqlException exception)
    {
        logger.LogError(exception, "SQL Server readiness check failed.");
        return Results.Json(
            new { error = new { code = "database_unavailable", message = "The database is not available." } },
            statusCode: StatusCodes.Status503ServiceUnavailable);
    }
});

api.MapGet("/companies", async () =>
{
    await using var connection = await OpenConnectionAsync(connectionString);
    await using var command = new SqlCommand("""
        SELECT CompanyId, Name, TaxNumber, Email, Phone, CreatedAt
        FROM dbo.Companies
        ORDER BY Name;
        """, connection);
    await using var reader = await command.ExecuteReaderAsync();
    var companies = new List<CompanyResponse>();
    while (await reader.ReadAsync())
    {
        companies.Add(new CompanyResponse(
            reader.GetInt32(0),
            reader.GetString(1),
            NullableString(reader, 2),
            NullableString(reader, 3),
            NullableString(reader, 4),
            reader.GetDateTime(5)));
    }
    return Results.Ok(new { data = companies });
});

api.MapPost("/companies", async Task<IResult> (CompanyInput input) =>
{
    if (!RequiredText(input.Name, 200, out var name))
        return Invalid("name", "name is required and must be 200 characters or fewer.");
    if (!OptionalText(input.TaxNumber, 50, out var taxNumber)
        || !OptionalText(input.Phone, 30, out var phone)
        || !ValidEmail(input.Email))
        return Invalid("contact", "Tax number, phone, or email is invalid.");

    await using var connection = await OpenConnectionAsync(connectionString);
    await using var command = new SqlCommand("""
        INSERT INTO dbo.Companies (Name, TaxNumber, Email, Phone)
        OUTPUT INSERTED.CompanyId, INSERTED.Name, INSERTED.TaxNumber,
               INSERTED.Email, INSERTED.Phone, INSERTED.CreatedAt
        VALUES (@name, @taxNumber, @email, @phone);
        """, connection);
    command.Parameters.Add("@name", SqlDbType.NVarChar, 200).Value = name;
    AddNullable(command, "@taxNumber", SqlDbType.NVarChar, 50, taxNumber);
    AddNullable(command, "@email", SqlDbType.NVarChar, 254, input.Email?.Trim());
    AddNullable(command, "@phone", SqlDbType.NVarChar, 30, phone);
    await using var reader = await command.ExecuteReaderAsync();
    await reader.ReadAsync();
    var company = new CompanyResponse(
        reader.GetInt32(0), reader.GetString(1), NullableString(reader, 2),
        NullableString(reader, 3), NullableString(reader, 4), reader.GetDateTime(5));
    return Results.Json(new { data = company }, statusCode: StatusCodes.Status201Created);
});

api.MapGet("/clients", async () =>
{
    await using var connection = await OpenConnectionAsync(connectionString);
    await using var command = new SqlCommand("""
        SELECT ClientId, Name, Email, Phone, TaxNumber, CreatedAt
        FROM dbo.Clients
        ORDER BY Name;
        """, connection);
    await using var reader = await command.ExecuteReaderAsync();
    var clients = new List<ClientResponse>();
    while (await reader.ReadAsync())
    {
        clients.Add(new ClientResponse(
            reader.GetInt32(0), reader.GetString(1), NullableString(reader, 2),
            NullableString(reader, 3), NullableString(reader, 4), reader.GetDateTime(5)));
    }
    return Results.Ok(new { data = clients });
});

api.MapPost("/clients", async Task<IResult> (ClientInput input) =>
{
    if (!RequiredText(input.Name, 200, out var name))
        return Invalid("name", "name is required and must be 200 characters or fewer.");
    if (!OptionalText(input.Phone, 30, out var phone)
        || !OptionalText(input.TaxNumber, 50, out var taxNumber)
        || !ValidEmail(input.Email))
        return Invalid("contact", "Phone, tax number, or email is invalid.");

    await using var connection = await OpenConnectionAsync(connectionString);
    await using var command = new SqlCommand("""
        INSERT INTO dbo.Clients (Name, Email, Phone, TaxNumber)
        OUTPUT INSERTED.ClientId, INSERTED.Name, INSERTED.Email,
               INSERTED.Phone, INSERTED.TaxNumber, INSERTED.CreatedAt
        VALUES (@name, @email, @phone, @taxNumber);
        """, connection);
    command.Parameters.Add("@name", SqlDbType.NVarChar, 200).Value = name;
    AddNullable(command, "@email", SqlDbType.NVarChar, 254, input.Email?.Trim());
    AddNullable(command, "@phone", SqlDbType.NVarChar, 30, phone);
    AddNullable(command, "@taxNumber", SqlDbType.NVarChar, 50, taxNumber);
    await using var reader = await command.ExecuteReaderAsync();
    await reader.ReadAsync();
    var client = new ClientResponse(
        reader.GetInt32(0), reader.GetString(1), NullableString(reader, 2),
        NullableString(reader, 3), NullableString(reader, 4), reader.GetDateTime(5));
    return Results.Json(new { data = client }, statusCode: StatusCodes.Status201Created);
});

api.MapGet("/products", async () =>
{
    await using var connection = await OpenConnectionAsync(connectionString);
    await using var command = new SqlCommand("""
        SELECT ProductId, Name, Description, UnitPrice, Currency, IsActive, CreatedAt
        FROM dbo.Products
        ORDER BY Name;
        """, connection);
    await using var reader = await command.ExecuteReaderAsync();
    var products = new List<ProductResponse>();
    while (await reader.ReadAsync())
    {
        products.Add(new ProductResponse(
            reader.GetInt32(0), reader.GetString(1), NullableString(reader, 2),
            reader.GetDecimal(3), reader.GetString(4).Trim(), reader.GetBoolean(5),
            reader.GetDateTime(6)));
    }
    return Results.Ok(new { data = products });
});

api.MapPost("/products", async Task<IResult> (ProductInput input) =>
{
    if (!RequiredText(input.Name, 200, out var name))
        return Invalid("name", "name is required and must be 200 characters or fewer.");
    if (!OptionalText(input.Description, 1000, out var description))
        return Invalid("description", "description must be 1000 characters or fewer.");
    if (input.UnitPrice is null or < 0
        || !HasTwoDecimalPlaces(input.UnitPrice.Value)
        || !ValidCurrency(input.Currency, out var currency))
        return Invalid("price", "unitPrice must be non-negative with at most two decimals, and currency must be a three-letter code.");

    await using var connection = await OpenConnectionAsync(connectionString);
    await using var command = new SqlCommand("""
        INSERT INTO dbo.Products (Name, Description, UnitPrice, Currency, IsActive)
        OUTPUT INSERTED.ProductId, INSERTED.Name, INSERTED.Description,
               INSERTED.UnitPrice, INSERTED.Currency, INSERTED.IsActive, INSERTED.CreatedAt
        VALUES (@name, @description, @unitPrice, @currency, @isActive);
        """, connection);
    command.Parameters.Add("@name", SqlDbType.NVarChar, 200).Value = name;
    AddNullable(command, "@description", SqlDbType.NVarChar, 1000, description);
    command.Parameters.Add("@unitPrice", SqlDbType.Decimal).Value = RoundMoney(input.UnitPrice.Value);
    command.Parameters["@unitPrice"].Precision = 18;
    command.Parameters["@unitPrice"].Scale = 2;
    command.Parameters.Add("@currency", SqlDbType.Char, 3).Value = currency;
    command.Parameters.Add("@isActive", SqlDbType.Bit).Value = input.IsActive ?? true;
    await using var reader = await command.ExecuteReaderAsync();
    await reader.ReadAsync();
    var product = new ProductResponse(
        reader.GetInt32(0), reader.GetString(1), NullableString(reader, 2),
        reader.GetDecimal(3), reader.GetString(4).Trim(), reader.GetBoolean(5),
        reader.GetDateTime(6));
    return Results.Json(new { data = product }, statusCode: StatusCodes.Status201Created);
});

api.MapGet("/invoices", async (HttpRequest request) =>
{
    var takeText = request.Query["take"].FirstOrDefault();
    var take = string.IsNullOrWhiteSpace(takeText) ? 100 : int.TryParse(takeText, out var parsedTake)
        ? parsedTake
        : 0;
    if (take is < 1 or > 500)
        return Invalid("take", "take must be an integer from 1 to 500.");

    var status = request.Query["status"].FirstOrDefault();
    if (status is not null && !ValidStatus(status))
        return Invalid("status", "status must be Pago, Pendente, Vencido, or Rascunho.");

    await using var connection = await OpenConnectionAsync(connectionString);
    await using var command = new SqlCommand("""
        SELECT TOP (@take)
            i.InvoiceId, i.InvoiceNumber, i.CompanyId, co.Name,
            i.ClientId, cl.Name, cl.Email, i.IssueDate, i.DueDate, i.Status,
            i.Currency, i.Subtotal, i.TaxRate, i.Discount, i.Total, i.CreatedAt
        FROM dbo.Invoices AS i
        INNER JOIN dbo.Clients AS cl ON cl.ClientId = i.ClientId
        LEFT JOIN dbo.Companies AS co ON co.CompanyId = i.CompanyId
        WHERE @status IS NULL OR i.Status = @status
        ORDER BY i.IssueDate DESC, i.InvoiceId DESC;
        """, connection);
    command.Parameters.Add("@take", SqlDbType.Int).Value = take;
    AddNullable(command, "@status", SqlDbType.NVarChar, 20, status);
    await using var reader = await command.ExecuteReaderAsync();
    var invoices = new List<InvoiceResponse>();
    while (await reader.ReadAsync())
        invoices.Add(ReadInvoice(reader));
    return Results.Ok(new { data = invoices });
});

api.MapGet("/invoices/{id:int}", async Task<IResult> (int id) =>
{
    if (id < 1) return Invalid("id", "id must be a positive integer.");
    await using var connection = await OpenConnectionAsync(connectionString);
    await using var command = new SqlCommand("""
        SELECT i.InvoiceId, i.InvoiceNumber, i.CompanyId, co.Name,
               i.ClientId, cl.Name, cl.Email, i.IssueDate, i.DueDate, i.Status,
               i.Currency, i.Subtotal, i.TaxRate, i.Discount, i.Total, i.CreatedAt
        FROM dbo.Invoices AS i
        INNER JOIN dbo.Clients AS cl ON cl.ClientId = i.ClientId
        LEFT JOIN dbo.Companies AS co ON co.CompanyId = i.CompanyId
        WHERE i.InvoiceId = @id;
        """, connection);
    command.Parameters.Add("@id", SqlDbType.Int).Value = id;
    await using var reader = await command.ExecuteReaderAsync();
    if (!await reader.ReadAsync())
        return Results.NotFound(new { error = new { code = "invoice_not_found", message = "Invoice not found." } });
    var invoice = ReadInvoice(reader);
    await reader.CloseAsync();

    await using var itemsCommand = new SqlCommand("""
        SELECT InvoiceItemId, ProductId, Description, Quantity, UnitPrice, LineTotal
        FROM dbo.InvoiceItems
        WHERE InvoiceId = @id
        ORDER BY InvoiceItemId;
        """, connection);
    itemsCommand.Parameters.Add("@id", SqlDbType.Int).Value = id;
    await using var itemsReader = await itemsCommand.ExecuteReaderAsync();
    var items = new List<InvoiceItemResponse>();
    while (await itemsReader.ReadAsync())
    {
        items.Add(new InvoiceItemResponse(
            itemsReader.GetInt32(0),
            itemsReader.IsDBNull(1) ? null : itemsReader.GetInt32(1),
            itemsReader.GetString(2), itemsReader.GetDecimal(3),
            itemsReader.GetDecimal(4), itemsReader.GetDecimal(5)));
    }
    return Results.Ok(new { data = invoice with { Items = items } });
});

api.MapPost("/invoices", async Task<IResult> (InvoiceInput input) =>
{
    if (!RequiredText(input.InvoiceNumber, 50, out var invoiceNumber))
        return Invalid("invoiceNumber", "invoiceNumber is required and must be 50 characters or fewer.");
    if (input.ClientId < 1 || input.CompanyId is < 1)
        return Invalid("clientId", "clientId and companyId must be positive IDs.");
    if (!TryDate(input.IssueDate, out var issueDate) || !TryDate(input.DueDate, out var dueDate)
        || dueDate < issueDate)
        return Invalid("dates", "issueDate and dueDate must use YYYY-MM-DD and dueDate cannot precede issueDate.");
    if (!ValidStatus(input.Status ?? "Pendente"))
        return Invalid("status", "status must be Pago, Pendente, Vencido, or Rascunho.");
    if (!ValidCurrency(input.Currency, out var currency))
        return Invalid("currency", "currency must be a three-letter code.");
    if (input.TaxRate is < 0 or > 100
        || input.Discount is < 0
        || (input.TaxRate is not null && !HasTwoDecimalPlaces(input.TaxRate.Value))
        || (input.Discount is not null && !HasTwoDecimalPlaces(input.Discount.Value)))
        return Invalid("amounts", "taxRate must be from 0 to 100, discount cannot be negative, and both must have at most two decimals.");
    if (input.Items is null or { Count: < 1 or > 100 })
        return Invalid("items", "items must contain between 1 and 100 entries.");

    var items = new List<InvoiceItemInput>();
    foreach (var item in input.Items)
    {
        if (item.ProductId is < 1 || !RequiredText(item.Description, 500, out var description)
            || item.Quantity is null or <= 0 || item.UnitPrice is null or < 0
            || (item.Quantity is not null && !HasTwoDecimalPlaces(item.Quantity.Value))
            || (item.UnitPrice is not null && !HasTwoDecimalPlaces(item.UnitPrice.Value)))
            return Invalid("items", "Each item needs a description, positive quantity, and non-negative unitPrice, with at most two decimals.");
        items.Add(item with { Description = description });
    }

    var taxRate = input.TaxRate ?? 0;
    var subtotal = RoundMoney(items.Sum(item => item.Quantity!.Value * item.UnitPrice!.Value));
    var tax = RoundMoney(subtotal * taxRate / 100);
    var discount = RoundMoney(input.Discount ?? 0);
    if (discount > subtotal + tax)
        return Invalid("discount", "discount cannot exceed subtotal plus tax.");
    var total = RoundMoney(subtotal + tax - discount);

    await using var connection = await OpenConnectionAsync(connectionString);
    await using var transaction = (SqlTransaction)await connection.BeginTransactionAsync();
    try
    {
        await using var command = new SqlCommand("""
            INSERT INTO dbo.Invoices
                (InvoiceNumber, CompanyId, ClientId, IssueDate, DueDate, Status,
                 Currency, Subtotal, TaxRate, Discount, Total)
            OUTPUT INSERTED.InvoiceId, INSERTED.InvoiceNumber, INSERTED.CompanyId,
                   INSERTED.ClientId, INSERTED.IssueDate, INSERTED.DueDate, INSERTED.Status,
                   INSERTED.Currency, INSERTED.Subtotal, INSERTED.TaxRate,
                   INSERTED.Discount, INSERTED.Total, INSERTED.CreatedAt
            VALUES
                (@invoiceNumber, @companyId, @clientId, @issueDate, @dueDate, @status,
                 @currency, @subtotal, @taxRate, @discount, @total);
            """, connection, transaction);
        command.Parameters.Add("@invoiceNumber", SqlDbType.NVarChar, 50).Value = invoiceNumber;
        command.Parameters.Add("@companyId", SqlDbType.Int).Value = input.CompanyId is null
            ? DBNull.Value
            : input.CompanyId.Value;
        command.Parameters.Add("@clientId", SqlDbType.Int).Value = input.ClientId;
        command.Parameters.Add("@issueDate", SqlDbType.Date).Value = issueDate;
        command.Parameters.Add("@dueDate", SqlDbType.Date).Value = dueDate;
        command.Parameters.Add("@status", SqlDbType.NVarChar, 20).Value = input.Status ?? "Pendente";
        command.Parameters.Add("@currency", SqlDbType.Char, 3).Value = currency;
        AddDecimal(command, "@subtotal", subtotal, 18, 2);
        AddDecimal(command, "@taxRate", taxRate, 5, 2);
        AddDecimal(command, "@discount", discount, 18, 2);
        AddDecimal(command, "@total", total, 18, 2);
        await using var reader = await command.ExecuteReaderAsync();
        await reader.ReadAsync();
        var savedInvoice = new InvoiceResponse(
            reader.GetInt32(0), reader.GetString(1),
            reader.IsDBNull(2) ? null : reader.GetInt32(2), null,
            reader.GetInt32(3), null, null, reader.GetDateTime(4), reader.GetDateTime(5),
            reader.GetString(6), reader.GetString(7).Trim(), reader.GetDecimal(8),
            reader.GetDecimal(9), reader.GetDecimal(10), reader.GetDecimal(11),
            reader.GetDateTime(12), []);
        await reader.CloseAsync();

        var savedItems = new List<InvoiceItemResponse>();
        foreach (var item in items)
        {
            var lineTotal = RoundMoney(item.Quantity!.Value * item.UnitPrice!.Value);
            await using var itemCommand = new SqlCommand("""
                INSERT INTO dbo.InvoiceItems
                    (InvoiceId, ProductId, Description, Quantity, UnitPrice, LineTotal)
                OUTPUT INSERTED.InvoiceItemId
                VALUES (@invoiceId, @productId, @description, @quantity, @unitPrice, @lineTotal);
                """, connection, transaction);
            itemCommand.Parameters.Add("@invoiceId", SqlDbType.Int).Value = savedInvoice.Id;
            itemCommand.Parameters.Add("@productId", SqlDbType.Int).Value = item.ProductId is null
                ? DBNull.Value
                : item.ProductId.Value;
            itemCommand.Parameters.Add("@description", SqlDbType.NVarChar, 500).Value = item.Description!;
            AddDecimal(itemCommand, "@quantity", item.Quantity.Value, 18, 2);
            AddDecimal(itemCommand, "@unitPrice", item.UnitPrice.Value, 18, 2);
            AddDecimal(itemCommand, "@lineTotal", lineTotal, 18, 2);
            var itemId = (int)(await itemCommand.ExecuteScalarAsync())!;
            savedItems.Add(new InvoiceItemResponse(
                itemId, item.ProductId, item.Description!, item.Quantity.Value,
                item.UnitPrice.Value, lineTotal));
        }

        await transaction.CommitAsync();
        return Results.Created(
            $"/api/v1/invoices/{savedInvoice.Id}",
            new { data = savedInvoice with { Items = savedItems } });
    }
    catch (SqlException exception) when (exception.Number is 2601 or 2627 or 547)
    {
        await transaction.RollbackAsync();
        return Results.Conflict(new
        {
            error = new
            {
                code = exception.Number is 2601 or 2627 ? "duplicate_or_related_record" : "related_record",
                message = "The invoice number or a referenced company, client, or product is invalid."
            }
        });
    }
});

app.Run("http://127.0.0.1:3001");

static async Task<SqlConnection> OpenConnectionAsync(string connectionString)
{
    var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    return connection;
}

static string GetDatabaseName(string connectionString) =>
    new SqlConnectionStringBuilder(connectionString).InitialCatalog;

static string? NullableString(SqlDataReader reader, int ordinal) =>
    reader.IsDBNull(ordinal) ? null : reader.GetString(ordinal);

static void AddNullable(
    SqlCommand command,
    string name,
    SqlDbType type,
    int size,
    string? value)
{
    var parameter = command.Parameters.Add(name, type, size);
    parameter.Value = value is null ? DBNull.Value : value;
}

static void AddDecimal(SqlCommand command, string name, decimal value, byte precision, byte scale)
{
    var parameter = command.Parameters.Add(name, SqlDbType.Decimal);
    parameter.Precision = precision;
    parameter.Scale = scale;
    parameter.Value = RoundMoney(value);
}

static decimal RoundMoney(decimal value) => decimal.Round(value, 2, MidpointRounding.AwayFromZero);

static bool HasTwoDecimalPlaces(decimal value) => decimal.Round(value, 2) == value;

static bool RequiredText(string? value, int maxLength, out string result)
{
    result = value?.Trim() ?? "";
    return result.Length > 0 && result.Length <= maxLength;
}

static bool OptionalText(string? value, int maxLength, out string? result)
{
    result = string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    return result is null || result.Length <= maxLength;
}

static bool ValidEmail(string? value) =>
    string.IsNullOrWhiteSpace(value)
    || (value.Length <= 254 && new EmailAddressAttribute().IsValid(value.Trim()));

static bool ValidCurrency(string? value, out string currency)
{
    currency = string.IsNullOrWhiteSpace(value) ? "AOA" : value.Trim().ToUpperInvariant();
    return Regex.IsMatch(currency, "^[A-Z]{3}$", RegexOptions.CultureInvariant);
}

static bool ValidStatus(string value) =>
    value is "Pago" or "Pendente" or "Vencido" or "Rascunho";

static bool TryDate(string? value, out DateTime date) =>
    DateTime.TryParseExact(
        value,
        "yyyy-MM-dd",
        CultureInfo.InvariantCulture,
        DateTimeStyles.None,
        out date);

static IResult Invalid(string field, string message) =>
    Results.ValidationProblem(new Dictionary<string, string[]> { [field] = [message] });

static InvoiceResponse ReadInvoice(SqlDataReader reader) =>
    new(
        reader.GetInt32(0), reader.GetString(1),
        reader.IsDBNull(2) ? null : reader.GetInt32(2), NullableString(reader, 3),
        reader.GetInt32(4), NullableString(reader, 5), NullableString(reader, 6),
        reader.GetDateTime(7), reader.GetDateTime(8), reader.GetString(9),
        reader.GetString(10).Trim(), reader.GetDecimal(11), reader.GetDecimal(12),
        reader.GetDecimal(13), reader.GetDecimal(14), reader.GetDateTime(15), []);

record CompanyInput(string? Name, string? TaxNumber, string? Email, string? Phone);
record CompanyResponse(int Id, string Name, string? TaxNumber, string? Email, string? Phone, DateTime CreatedAt);
record ClientInput(string? Name, string? Email, string? Phone, string? TaxNumber);
record ClientResponse(int Id, string Name, string? Email, string? Phone, string? TaxNumber, DateTime CreatedAt);
record ProductInput(string? Name, string? Description, decimal? UnitPrice, string? Currency, bool? IsActive);
record ProductResponse(
    int Id, string Name, string? Description, decimal UnitPrice,
    string Currency, bool IsActive, DateTime CreatedAt);
record InvoiceInput(
    string? InvoiceNumber, int ClientId, int? CompanyId, string? IssueDate,
    string? DueDate, string? Status, string? Currency, decimal? TaxRate,
    decimal? Discount, List<InvoiceItemInput>? Items);
record InvoiceItemInput(int? ProductId, string? Description, decimal? Quantity, decimal? UnitPrice);
record InvoiceItemResponse(
    int Id, int? ProductId, string Description, decimal Quantity, decimal UnitPrice, decimal LineTotal);
record InvoiceResponse(
    int Id, string InvoiceNumber, int? CompanyId, string? CompanyName,
    int ClientId, string? ClientName, string? ClientEmail, DateTime IssueDate,
    DateTime DueDate, string Status, string Currency, decimal Subtotal,
    decimal TaxRate, decimal Discount, decimal Total, DateTime CreatedAt,
    List<InvoiceItemResponse> Items);
