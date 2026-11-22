# Finora API

The API is an ASP.NET Core service using PostgreSQL through the Npgsql .NET driver. It listens
only on `127.0.0.1:3001` by default.

## Requirements

- .NET 10 SDK
- PostgreSQL server
- A local PostgreSQL role matching the Linux account that runs the API, with ownership of
  `AccountingAppDb`

The default connection uses the local PostgreSQL Unix socket on port `5433` and peer
authentication. It stores no database password. If PostgreSQL uses a different port, or you use
TCP or password authentication, override
`ConnectionStrings__Finora` with your own connection string and keep credentials out of source
control.

## Install and configure PostgreSQL on Ubuntu

```bash
sudo apt update
sudo apt install postgresql
sudo systemctl enable --now postgresql
sudo -u postgres createuser --port=5433 --login luvflava
sudo -u postgres createdb --port=5433 --owner=luvflava AccountingAppDb
psql -h /var/run/postgresql -p 5433 -U luvflava -d AccountingAppDb -f Backend/schema.sql
```

The role name must match the Linux account that runs the API. If the role or database already
exists, keep it and ensure the role owns `AccountingAppDb`. Use the PostgreSQL cluster's actual
port if it is not `5433`. `schema.sql` creates the Finora tables and indexes without dropping
existing data.

## Connect from VS Code

The Microsoft PostgreSQL extension (`ms-ossdata.vscode-pgsql`) is installed. In VS Code, run
`PGSQL: Add New Connection` and enter:

- Host: `/var/run/postgresql`
- Port: `5433`
- Database: `AccountingAppDb`
- User: your Linux username (for this setup, `luvflava`)

The socket connection uses local peer authentication, so no database password is needed.

## Restore, build, and run

From the repository root:

```bash
dotnet restore Backend/Finora.Api.csproj
dotnet build Backend/Finora.Api.csproj --no-restore
dotnet run --project Backend/Finora.Api.csproj
```

Override the connection locally without changing source control by setting
`ConnectionStrings__Finora`, for example:

```bash
export ConnectionStrings__Finora='Host=localhost;Port=5432;Database=AccountingAppDb;Username=finora_app;Password=your-local-secret'
```

Check the service and its database connection:

- `GET http://127.0.0.1:3001/api/v1`
- `GET http://127.0.0.1:3001/api/v1/health`
- `GET http://127.0.0.1:3001/api/v1/health/ready`
- `http://127.0.0.1:3001/swagger` (Swagger UI)
- `http://127.0.0.1:3001/swagger/v1/swagger.json` (OpenAPI document)

## API endpoints

- `GET, POST /api/v1/companies`
- `GET, POST /api/v1/clients`
- `GET, POST /api/v1/products`
- `GET /api/v1/invoices?take=100&status=Pendente`
- `GET /api/v1/invoices/{id}` (includes invoice items)
- `POST /api/v1/invoices` (saves the invoice and its items transactionally)

The API permits the listed development origins, including `null` for pages opened from `file://`.
It is intentionally bound to the local machine and has no user authentication yet. Do not expose
it to a public network without adding authentication and authorization.
