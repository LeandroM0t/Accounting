# Finora API

The API is an ASP.NET Core service using PostgreSQL through the Npgsql .NET driver. It listens
only on `localhost:3001` by default. Company and client accounts use PBKDF2 password hashes,
opaque HttpOnly session cookies, and profile permissions enforced by the API.

## Requirements

- .NET 10 SDK
- PostgreSQL server
- PostgreSQL database `finora_db`
- A local PostgreSQL role matching the Linux account that runs the API, with access to
  `finora_db`

The default connection uses the local PostgreSQL Unix socket on port `5433` and peer
authentication. It stores no database password. The schema owner can be a separate role; grant
the API role access to the tables and sequences. If PostgreSQL uses a different port, or you use
TCP or password authentication, override
`ConnectionStrings__Finora` with your own connection string and keep credentials out of source
control.

## Install and configure PostgreSQL on Ubuntu

```bash
sudo apt update
sudo apt install postgresql
sudo systemctl enable --now postgresql
sudo -u postgres createuser --port=5433 --login luvflava
sudo -u postgres createuser --port=5433 --login finora_user
sudo -u postgres createdb --port=5433 --owner=finora_user finora_db
sudo -u postgres psql -p 5433 -d finora_db -c "SET ROLE finora_user" -f Backend/schema.sql
sudo -u postgres psql -p 5433 -d finora_db -c "GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO luvflava"
sudo -u postgres psql -p 5433 -d finora_db -c "GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO luvflava"
```

The API role name must match the Linux account that runs the API. If a role or database already
exists, keep it and grant the API role the required access instead of recreating it. Use the
PostgreSQL cluster's actual port if it is not `5433`. `schema.sql` creates the Finora tables and
indexes without dropping existing data.

## Connect from VS Code

The Microsoft PostgreSQL extension (`ms-ossdata.vscode-pgsql`) is installed. In VS Code, run
`PGSQL: Add New Connection` and enter:

- Host: `/var/run/postgresql`
- Port: `5433`
- Database: `finora_db`
- User: your Linux username (for this setup, `luvflava`)

The socket connection uses local peer authentication, so no database password is needed.

## Initial administrator

The first company administrator is created once through the login page. Configure a random
bootstrap key of at least 32 characters in the API process environment; do not put it in
`appsettings.json` or source control. For example, in the same shell used to run the API:

```bash
export Bootstrap__Key="$(openssl rand -base64 48)"
dotnet run --project Backend/Finora.Api.csproj
```

Open the login page from the same computer that runs the API, using a local HTTP server on an
origin listed in `AllowedOrigins`. Choose **Configurar primeiro administrador** and enter the
company name, administrator name, email, and password. The browser does not receive or submit the
bootstrap key; the API uses its server-side configuration and only enables setup for loopback
requests while the database has no company or user. The key is never stored in the database.
After setup, remove `Bootstrap__Key` from the API environment.

The account-management APIs require an authenticated session. Keep the frontend origin in
`AllowedOrigins` and serve the frontend over HTTP; `file://` pages are deliberately not allowed
because they cannot securely use the session cookie. All write requests are checked for a
same-site request marker, and login/setup are rate limited.

Client portal accounts are created from **Clients → Users** and are bound to one client record.
They can only enter the client portal and see that client's invoices. Employee accounts are
managed under **Options → Users and permissions**. Their effective module permissions are stored
on their access profile and checked by both the page guard and the API.

After updating an existing database, re-run `Backend/schema.sql` as the schema owner and grant
the API role access to the new tables and indexes if its default privileges do not already cover
them:

```bash
psql -p 5433 -d finora_db -U finora_user -f Backend/schema.sql
sudo -u postgres psql -p 5433 -d finora_db -c "GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO luvflava"
sudo -u postgres psql -p 5433 -d finora_db -c "GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO luvflava"
```

## Restore, build, and run

From the repository root:

```bash
dotnet restore Backend/Finora.Api.csproj
dotnet build Backend/Finora.Api.csproj --no-restore
dotnet run --project Backend/Finora.Api.csproj
```

The API defaults to `http://localhost:3001`. It also serves the HTML application at
`/Index.html` and the `Assets`, `Admin/Faturacao`, and `Login` paths. Only those frontend
directories are exposed; the backend source, configuration, and database schema are not.

Override the connection locally without changing source control by setting
`ConnectionStrings__Finora`, for example:

```bash
export ConnectionStrings__Finora='Host=localhost;Port=5432;Database=finora_db;Username=finora_app;Password=your-local-secret'
```

## Always-on localhost service

The checked-in `finora-api.service` is a user-level systemd unit for this workspace. It binds
only to `localhost:3001`, starts at boot, and restarts if it exits. The API also serves the HTML
application, so open `http://localhost:3001/Index.html`.

To install or refresh the service from the repository root:

```bash
dotnet publish Backend/Finora.Api.csproj -c Release -o Backend/bin/Release/net10.0/publish
install -D -m 644 Backend/finora-api.service \
  "$HOME/.config/systemd/user/finora-api.service"
systemctl --user daemon-reload
systemctl --user enable --now finora-api.service
sudo loginctl enable-linger "$USER"
```

Lingering keeps the user service running after logout and starts it at boot. To check it, run
`systemctl --user status finora-api.service` and open
`http://localhost:3001/api/v1/health/ready`. This configuration is intentionally restricted to
the current computer; LAN and public access are not enabled.

Check the service and its database connection:

- `GET http://localhost:3001/api/v1`
- `GET http://localhost:3001/api/v1/health`
- `GET http://localhost:3001/api/v1/health/ready`
- `http://localhost:3001/swagger` (Swagger UI)
- `http://localhost:3001/swagger/v1/swagger.json` (OpenAPI document)

## API endpoints

- `POST /api/v1/auth/bootstrap` (one-time, server key configured; loopback requests only)
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `POST /api/v1/auth/logout`
- `GET, POST /api/v1/users`; `PUT, DELETE /api/v1/users/{id}`
- `GET, POST /api/v1/profiles`; `PUT, DELETE /api/v1/profiles/{id}`
- `GET /api/v1/permissions`
- `GET /api/v1/client-users`, `GET /api/v1/client-users/clients`, `POST /api/v1/client-users`
- `DELETE /api/v1/client-users/{id}`
- `GET /api/v1/portal` (scoped to the authenticated client's records)
- `GET, POST /api/v1/companies`
- `GET, POST /api/v1/clients`
- `GET, POST /api/v1/products`
- `GET /api/v1/invoices?take=100&status=Pendente`
- `GET /api/v1/invoices/{id}` (includes invoice items)
- `POST /api/v1/invoices` (saves the invoice and its items transactionally)

The account requests and sample payloads are in `Backend/accounts.http`. Its `{{bootstrapKey}}`
and `{{adminPassword}}` variables must be supplied locally and are intentionally not committed.

The API permits only the explicitly listed development origins and is intentionally bound to the
local machine. Do not expose it to a public network without configuring HTTPS, production origins,
and deployment-specific protections.
