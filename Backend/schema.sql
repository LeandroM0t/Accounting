IF OBJECT_ID(N'dbo.Companies', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Companies (
        CompanyId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Companies PRIMARY KEY,
        Name nvarchar(200) NOT NULL,
        TaxNumber nvarchar(50) NULL,
        Email nvarchar(254) NULL,
        Phone nvarchar(30) NULL,
        CreatedAt datetime2(0) NOT NULL CONSTRAINT DF_Companies_CreatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_Companies_Name UNIQUE (Name)
    );
END;

IF OBJECT_ID(N'dbo.Clients', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Clients (
        ClientId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Clients PRIMARY KEY,
        Name nvarchar(200) NOT NULL,
        Email nvarchar(254) NULL,
        Phone nvarchar(30) NULL,
        TaxNumber nvarchar(50) NULL,
        CreatedAt datetime2(0) NOT NULL CONSTRAINT DF_Clients_CreatedAt DEFAULT SYSUTCDATETIME()
    );
END;

IF OBJECT_ID(N'dbo.Products', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Products (
        ProductId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Products PRIMARY KEY,
        Name nvarchar(200) NOT NULL,
        Description nvarchar(1000) NULL,
        UnitPrice decimal(18,2) NOT NULL,
        Currency char(3) NOT NULL CONSTRAINT DF_Products_Currency DEFAULT 'AOA',
        IsActive bit NOT NULL CONSTRAINT DF_Products_IsActive DEFAULT 1,
        CreatedAt datetime2(0) NOT NULL CONSTRAINT DF_Products_CreatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_Products_UnitPrice CHECK (UnitPrice >= 0)
    );
END;

IF OBJECT_ID(N'dbo.Invoices', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Invoices (
        InvoiceId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Invoices PRIMARY KEY,
        InvoiceNumber nvarchar(50) NOT NULL,
        CompanyId int NULL,
        ClientId int NOT NULL,
        IssueDate date NOT NULL,
        DueDate date NOT NULL,
        Status nvarchar(20) NOT NULL CONSTRAINT DF_Invoices_Status DEFAULT N'Pendente',
        Currency char(3) NOT NULL CONSTRAINT DF_Invoices_Currency DEFAULT 'AOA',
        Subtotal decimal(18,2) NOT NULL,
        TaxRate decimal(5,2) NOT NULL CONSTRAINT DF_Invoices_TaxRate DEFAULT 0,
        Discount decimal(18,2) NOT NULL CONSTRAINT DF_Invoices_Discount DEFAULT 0,
        Total decimal(18,2) NOT NULL,
        CreatedAt datetime2(0) NOT NULL CONSTRAINT DF_Invoices_CreatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_Invoices_InvoiceNumber UNIQUE (InvoiceNumber),
        CONSTRAINT CK_Invoices_Status CHECK (Status IN (N'Pago', N'Pendente', N'Vencido', N'Rascunho')),
        CONSTRAINT CK_Invoices_Dates CHECK (DueDate >= IssueDate),
        CONSTRAINT CK_Invoices_Amounts CHECK (Subtotal >= 0 AND Discount >= 0 AND Total >= 0),
        CONSTRAINT FK_Invoices_Companies FOREIGN KEY (CompanyId) REFERENCES dbo.Companies (CompanyId),
        CONSTRAINT FK_Invoices_Clients FOREIGN KEY (ClientId) REFERENCES dbo.Clients (ClientId)
    );
END;

IF OBJECT_ID(N'dbo.InvoiceItems', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.InvoiceItems (
        InvoiceItemId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_InvoiceItems PRIMARY KEY,
        InvoiceId int NOT NULL,
        ProductId int NULL,
        Description nvarchar(500) NOT NULL,
        Quantity decimal(18,2) NOT NULL,
        UnitPrice decimal(18,2) NOT NULL,
        LineTotal decimal(18,2) NOT NULL,
        CONSTRAINT CK_InvoiceItems_Quantity CHECK (Quantity > 0),
        CONSTRAINT CK_InvoiceItems_UnitPrice CHECK (UnitPrice >= 0),
        CONSTRAINT FK_InvoiceItems_Invoices FOREIGN KEY (InvoiceId)
            REFERENCES dbo.Invoices (InvoiceId) ON DELETE CASCADE,
        CONSTRAINT FK_InvoiceItems_Products FOREIGN KEY (ProductId)
            REFERENCES dbo.Products (ProductId)
    );
END;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_Invoices_ClientId_IssueDate'
      AND object_id = OBJECT_ID(N'dbo.Invoices')
)
BEGIN
    CREATE INDEX IX_Invoices_ClientId_IssueDate
        ON dbo.Invoices (ClientId, IssueDate DESC);
END;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_InvoiceItems_InvoiceId'
      AND object_id = OBJECT_ID(N'dbo.InvoiceItems')
)
BEGIN
    CREATE INDEX IX_InvoiceItems_InvoiceId ON dbo.InvoiceItems (InvoiceId);
END;
