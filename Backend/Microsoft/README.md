# Finora API — Microsoft SQL Server

This is a separate SQL Server version of the Finora ASP.NET Core API. It uses
`Microsoft.Data.SqlClient` and its own SQL Server schema; it does not change the PostgreSQL
backend in `Backend/`.

## Requirements

- .NET 10 SDK
- Microsoft SQL Server 2019 or later
- A SQL Server database and login with permission to create/use the schema

Set the connection string through user secrets or the process environment; do not commit database
credentials. For example, on Linux or macOS:

```bash
export ConnectionStrings__Finora='Server=localhost,1433;Database=finora_db;User Id=finora_user;Password=YOUR_LOCAL_PASSWORD;Encrypt=True;TrustServerCertificate=True'
```

For Windows integrated authentication, use a connection string appropriate for the installed SQL
Server and `Microsoft.Data.SqlClient` platform support.

Create the database, then execute `schema.sql` against it using SQL Server Management Studio,
Azure Data Studio, or `sqlcmd`:

```bash
sqlcmd -S localhost,1433 -d finora_db -U finora_user -P "$SQLSERVER_PASSWORD" -b -i Backend/Microsoft/schema.sql
```

The schema creates Finora tables, constraints, indexes, and permission records. It does not drop
existing tables or data.

## Run

From the repository root:

```bash
dotnet restore Backend/Microsoft/Finora.Microsoft.Api.csproj
dotnet build Backend/Microsoft/Finora.Microsoft.Api.csproj --no-restore
dotnet run --project Backend/Microsoft/Finora.Microsoft.Api.csproj
```

The API listens on `http://localhost:3002`, leaving the PostgreSQL version on port `3001`.
It serves the existing application under `/Admin`, `/Assets`, and `/Login`, and the repository
root `Index.html` at `/Index.html`. The SQL Server readiness endpoint is
`GET /api/v1/health/ready`; Swagger UI is available at `/swagger`.

Configure a random bootstrap key of at least 32 characters in the API process environment before
creating the first administrator:

```bash
export Bootstrap__Key="$(openssl rand -base64 48)"
dotnet run --project Backend/Microsoft/Finora.Microsoft.Api.csproj
```

Initial administrator setup is restricted to loopback requests. Keep the API bound to localhost
unless deployment-specific HTTPS, origin, authentication, and network protections are configured.
