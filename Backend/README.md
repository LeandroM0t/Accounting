# Finora API

The API is an ASP.NET Core service connected to Microsoft SQL Server using Windows Integrated
Authentication. It listens only on `127.0.0.1:3001` by default.

## Requirements

- .NET 10 SDK
- SQL Server at `DESKTOP-H13DA2M\Leandro`
- An existing database named `AccountingAppDb`
- The Windows account running the API must have database access and permission to create tables

## Configure and run

The default connection is in `appsettings.json`. Override it locally without changing source
control by setting the `ConnectionStrings__Finora` environment variable. The connection uses
Windows Integrated Authentication; no username or password is stored by this project.

From the repository root in PowerShell:

```powershell
dotnet restore Backend\Finora.Api.csproj
dotnet run --project Backend\Finora.Api.csproj
```

In SQL Server Management Studio, connect to the configured database and run `Backend\schema.sql`.
The script creates missing Finora tables and indexes; it does not create or drop the database.
Review the script before running it against a database that already contains Finora tables.

Check the service and its database connection:

- `GET http://127.0.0.1:3001/api/v1`
- `GET http://127.0.0.1:3001/api/v1/health`
- `GET http://127.0.0.1:3001/api/v1/health/ready`

## API endpoints

- `GET, POST /api/v1/companies`
- `GET, POST /api/v1/clients`
- `GET, POST /api/v1/products`
- `GET /api/v1/invoices?take=100&status=Pendente`
- `GET /api/v1/invoices/{id}` (includes invoice items)
- `POST /api/v1/invoices` (saves the invoice and its items transactionally)

Request and response bodies use JSON. Invoice statuses are `Pago`, `Pendente`, `Vencido`, and
`Rascunho`. The API validates inputs, uses SQL parameters, and calculates invoice totals on the
server.

The API permits the listed development origins, including `null` for pages opened from `file://`.
It is intentionally bound to the local machine and has no user authentication yet. Do not change
the binding or expose it to a public network without adding authentication and authorization.
