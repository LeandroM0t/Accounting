const portalFeedback = document.getElementById("portalFeedback");
const portalInvoiceRows = document.getElementById("portalInvoiceRows");

async function loadClientPortal() {
    const response = await window.finoraApi.request("/portal");
    const portal = response.data;
    document.getElementById("portalUserName").textContent = portal.fullName;
    document.getElementById("portalClientName").textContent = portal.client.name;
    document.getElementById("portalContact").textContent =
        [portal.client.email, portal.client.phone].filter(Boolean).join(" · ");

    const currencyLocale = document.documentElement.lang || "pt-AO";
    const rows = portal.invoices.map((invoice) => {
        const row = document.createElement("tr");
        const number = document.createElement("td");
        number.textContent = invoice.invoiceNumber;
        const issueDate = document.createElement("td");
        issueDate.textContent = new Intl.DateTimeFormat(currencyLocale).format(
            new Date(`${invoice.issueDate}T00:00:00`),
        );
        const dueDate = document.createElement("td");
        dueDate.textContent = new Intl.DateTimeFormat(currencyLocale).format(
            new Date(`${invoice.dueDate}T00:00:00`),
        );
        const status = document.createElement("td");
        status.textContent = window.finoraTranslate?.(invoice.status) || invoice.status;
        const total = document.createElement("td");
        total.textContent = new Intl.NumberFormat(currencyLocale, {
            style: "currency",
            currency: invoice.currency,
        }).format(invoice.total);
        row.append(number, issueDate, dueDate, status, total);
        return row;
    });
    portalInvoiceRows.replaceChildren(...rows);
    portalFeedback.textContent = rows.length
        ? ""
        : (window.finoraTranslate?.("Ainda não existem facturas.") || "Ainda não existem facturas.");
}

document.getElementById("portalSignOut").addEventListener("click", function () {
    window.finoraAuth.logout().catch((error) => {
        portalFeedback.textContent = window.finoraTranslate?.(error.message) || error.message;
    });
});

loadClientPortal().catch((error) => {
    portalFeedback.textContent = window.finoraTranslate?.(error.message) || error.message;
});
