using Microsoft.Data.SqlClient;

namespace Finora.Api.Services;

public static class SqlServerErrors
{
    public static bool IsUniqueViolation(SqlException exception) =>
        exception.Number is 2601 or 2627;

    public static bool IsForeignKeyViolation(SqlException exception) =>
        exception.Number == 547;
}
