const invoiceRows = document.getElementById("invoiceRows");
const invoiceSearch = document.getElementById("invoiceSearch");
const globalSearch = document.getElementById("globalSearch");
const tableCount = document.getElementById("tableCount");
const pageToast = document.getElementById("pageToast");
const invoiceDialog = document.getElementById("invoiceDialog");
const invoiceForm = document.getElementById("invoiceForm");
const invoiceItems = document.getElementById("invoiceItems");
const invoiceClient = document.getElementById("invoiceClient");
const invoiceCurrency = document.getElementById("invoiceCurrency");
const invoiceIssueDate = document.getElementById("invoiceIssueDate");
const invoiceDueDate = document.getElementById("invoiceDueDate");
const invoiceDiscount = document.getElementById("invoiceDiscount");
const companySwitcher = document.getElementById("companySwitcher");
const companyMenu = document.getElementById("companyMenu");
const settingsMenuToggle = document.getElementById("settingsMenuToggle");
const settingsSubmenu = document.getElementById("settingsSubmenu");
const dashboardShell = document.querySelector(".dashboard-shell");
const sidebarToggle = document.getElementById("sidebarToggle");
let activeStatus = "all";
let toastTimer;

sidebarToggle.addEventListener("click", function () {
    const isCollapsed = dashboardShell.classList.toggle("is-sidebar-collapsed");
    const label = isCollapsed ? "Expandir painel" : "Recolher painel";
    sidebarToggle.setAttribute("aria-expanded", String(!isCollapsed));
    sidebarToggle.setAttribute("aria-label", label);
    sidebarToggle.title = label;
    if (isCollapsed) closeCompanyMenu();
});

function closeCompanyMenu() {
    companyMenu.hidden = true;
    companySwitcher.setAttribute("aria-expanded", "false");
}

function closeSettingsMenu() {
    settingsSubmenu.hidden = true;
    settingsMenuToggle.setAttribute("aria-expanded", "false");
}

companySwitcher.addEventListener("click", function () {
    const isOpening = companyMenu.hidden;
    companyMenu.hidden = !isOpening;
    companySwitcher.setAttribute("aria-expanded", String(isOpening));
});

settingsMenuToggle.addEventListener("click", function () {
    const isOpening = settingsSubmenu.hidden;
    settingsSubmenu.hidden = !isOpening;
    settingsMenuToggle.setAttribute("aria-expanded", String(isOpening));
    if (isOpening) closeCompanyMenu();
});

document.getElementById("manageCompanies").addEventListener("click", function () {
    closeCompanyMenu();
    showToast("A gestão de empresas estará disponível em breve.");
});

document.addEventListener("click", function (event) {
    if (!event.target.closest(".company-menu")) {
        closeCompanyMenu();
    }
    if (!event.target.closest(".settings-menu")) {
        closeSettingsMenu();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        if (!companyMenu.hidden) {
            closeCompanyMenu();
            companySwitcher.focus();
        }
        if (!settingsSubmenu.hidden) {
            closeSettingsMenu();
            settingsMenuToggle.focus();
        }
    }
});

function showToast(message) {
    pageToast.textContent = message;
    pageToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        pageToast.classList.remove("is-visible");
    }, 2800);
}

function filterInvoices() {
    const query = invoiceSearch.value.trim().toLocaleLowerCase();
    const rows = [...invoiceRows.querySelectorAll("tr")];
    let visibleCount = 0;

    rows.forEach(function (row) {
        const statusMatches =
            activeStatus === "all" || row.dataset.status === activeStatus;
        const queryMatches = row.textContent.toLocaleLowerCase().includes(query);
        const isVisible = statusMatches && queryMatches;
        row.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
    });

    tableCount.textContent = `Mostrando ${visibleCount} de 148 facturas`;
}

function formatInvoiceAmount(amount) {
    return amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function updateInvoiceTotals() {
    const subtotal = [...invoiceItems.querySelectorAll(".invoice-item-row")].reduce(
        function (sum, item) {
            const quantity = Number(item.querySelector(".item-quantity").value) || 0;
            const price = Number(item.querySelector(".item-price").value) || 0;
            return sum + quantity * price;
        },
        0
    );
    const tax = subtotal * Number(document.getElementById("invoiceTax").value) / 100;
    const discount = Number(invoiceDiscount.value) || 0;
    const total = subtotal + tax - discount;
    const currency = invoiceCurrency.value;
    const format = (amount) => `${formatInvoiceAmount(amount)} ${currency}`;

    document.getElementById("invoiceSubtotal").textContent = format(subtotal);
    document.getElementById("invoiceTaxDiscount").textContent = format(tax - discount);
    document.getElementById("invoiceTotal").textContent = format(total);
    invoiceDiscount.setCustomValidity(
        discount > subtotal + tax ? "O desconto não pode exceder o subtotal e o imposto." : ""
    );
    document.querySelectorAll(".currency-label").forEach(function (label) {
        label.textContent = currency;
    });
}

function updateInvoiceNumber() {
    const numbers = [...invoiceRows.querySelectorAll("td:nth-child(2) strong")]
        .map((cell) => Number(cell.textContent.match(/(\d+)$/)?.[1]))
        .filter(Number.isFinite);
    const nextNumber = Math.max(1048, ...numbers) + 1;
    document.getElementById("invoiceNumber").value =
        `INV-${new Date().getFullYear()}-${nextNumber}`;
}

function populateInvoiceClients() {
    const clients = new Map();
    invoiceRows.querySelectorAll(".client-cell").forEach(function (client) {
        const details = client.querySelector("span");
        const name = details.childNodes[0].textContent.trim();
        const email = details.querySelector("small").textContent.trim();
        if (email) clients.set(email, name);
    });

    invoiceClient.replaceChildren(new Option("Seleccione um cliente", ""));
    clients.forEach(function (name, email) {
        const option = new Option(`${name} (${email})`, email);
        option.dataset.clientName = name;
        invoiceClient.add(option);
    });
}

function prepareInvoiceForm() {
    invoiceForm.reset();
    invoiceItems.querySelectorAll(".invoice-item-row").forEach(function (row, index) {
        if (index > 0) row.remove();
    });
    updateInvoiceItemButtons();
    populateInvoiceClients();
    updateInvoiceNumber();
    invoiceDueDate.setCustomValidity("");

    const today = new Date();
    const dueDate = new Date(today);
    dueDate.setDate(dueDate.getDate() + 30);
    const toDateInput = (date) => {
        const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
        return localDate.toISOString().slice(0, 10);
    };
    invoiceIssueDate.value = toDateInput(today);
    invoiceDueDate.value = toDateInput(dueDate);
    invoiceDueDate.min = invoiceIssueDate.value;
    updateInvoiceTotals();
}

function updateInvoiceItemButtons() {
    const rows = [...invoiceItems.querySelectorAll(".invoice-item-row")];
    rows.forEach(function (row) {
        row.querySelector(".remove-invoice-item").disabled = rows.length === 1;
    });
}

document.querySelectorAll(".tab-button").forEach(function (button) {
    button.addEventListener("click", function () {
        activeStatus = button.dataset.status;
        document.querySelectorAll(".tab-button").forEach(function (tab) {
            const isActive = tab === button;
            tab.classList.toggle("is-active", isActive);
            tab.setAttribute("aria-selected", String(isActive));
        });
        filterInvoices();
    });
});

invoiceSearch.addEventListener("input", filterInvoices);
globalSearch.addEventListener("input", function () {
    invoiceSearch.value = globalSearch.value;
    filterInvoices();
});

document.getElementById("selectAll").addEventListener("change", function (event) {
    invoiceRows.querySelectorAll('tr:not([hidden]) input[type="checkbox"]').forEach(
        function (checkbox) {
            checkbox.checked = event.target.checked;
        }
    );
});

document.getElementById("exportButton").addEventListener("click", function () {
    const rows = [...invoiceRows.querySelectorAll("tr:not([hidden])")];
    const csvRows = [
        ["Número de factura", "Cliente", "Quantia", "Estado", "Data de vencimento"],
        ...rows.map(function (row) {
            const cells = row.querySelectorAll("td");
            return [
                cells[1].textContent.trim(),
                cells[2].querySelector(".client-cell > span").childNodes[0].textContent.trim(),
                cells[3].textContent.trim(),
                cells[4].textContent.trim().replace(/^•\s*/, ""),
                cells[5].textContent.trim()
            ];
        })
    ];
    const csv = csvRows
        .map((row) =>
            row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")
        )
        .join("\r\n");
    const downloadUrl = URL.createObjectURL(
        new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" })
    );
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = "finora-facturas.csv";
    downloadLink.click();
    URL.revokeObjectURL(downloadUrl);
});

document.getElementById("createInvoiceButton").addEventListener("click", function () {
    prepareInvoiceForm();
    invoiceDialog.showModal();
});

const dashboardUrl = new URL(window.location.href);
if (dashboardUrl.searchParams.get("openInvoice") === "1") {
    prepareInvoiceForm();
    invoiceDialog.showModal();
    dashboardUrl.searchParams.delete("openInvoice");
    window.history.replaceState(null, "", dashboardUrl);
}

document.getElementById("closeInvoiceDialog").addEventListener("click", function () {
    invoiceDialog.close();
});

document.getElementById("cancelInvoice").addEventListener("click", function () {
    invoiceDialog.close();
});

document.getElementById("addInvoiceItem").addEventListener("click", function () {
    const row = invoiceItems.querySelector(".invoice-item-row").cloneNode(true);
    row.querySelector(".item-name").value = "Identidade de marca";
    row.querySelector(".item-quantity").value = "1";
    row.querySelector(".item-price").value = "0";
    invoiceItems.append(row);
    updateInvoiceItemButtons();
    updateInvoiceTotals();
    row.querySelector(".item-name").focus();
});

invoiceItems.addEventListener("click", function (event) {
    const removeButton = event.target.closest(".remove-invoice-item");
    if (!removeButton || invoiceItems.querySelectorAll(".invoice-item-row").length === 1) {
        return;
    }

    removeButton.closest(".invoice-item-row").remove();
    updateInvoiceItemButtons();
    updateInvoiceTotals();
});

invoiceItems.addEventListener("input", updateInvoiceTotals);
document.getElementById("invoiceTax").addEventListener("change", updateInvoiceTotals);
invoiceCurrency.addEventListener("change", updateInvoiceTotals);
invoiceDiscount.addEventListener("input", updateInvoiceTotals);
invoiceIssueDate.addEventListener("change", function () {
    invoiceDueDate.min = invoiceIssueDate.value;
    invoiceDueDate.setCustomValidity(
        invoiceDueDate.value < invoiceIssueDate.value
            ? "A data de vencimento deve ser igual ou posterior à data de emissão."
            : ""
    );
});
invoiceDueDate.addEventListener("change", function () {
    invoiceDueDate.setCustomValidity(
        invoiceDueDate.value < invoiceIssueDate.value
            ? "A data de vencimento deve ser igual ou posterior à data de emissão."
            : ""
    );
});

invoiceForm.addEventListener("submit", function (event) {
    if (event.submitter?.id !== "saveInvoice") return;
    event.preventDefault();
    if (!invoiceForm.reportValidity()) return;

    const selectedClient = invoiceClient.selectedOptions[0];
    const clientName = selectedClient.dataset.clientName;
    const email = selectedClient.value;
    const amount = Number(
        document.getElementById("invoiceTotal").textContent.replace(/[^\d.-]/g, "")
    );
    const invoiceNumber = document.getElementById("invoiceNumber").value;
    const currency = invoiceCurrency.value;
    const initials = clientName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0].toLocaleUpperCase())
        .join("");
    const row = document.createElement("tr");
    row.dataset.status = "Pendente";

    const checkboxCell = document.createElement("td");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.setAttribute("aria-label", `Seleccionar ${invoiceNumber}`);
    checkboxCell.append(checkbox);

    const numberCell = document.createElement("td");
    const numberText = document.createElement("strong");
    numberText.textContent = invoiceNumber;
    numberCell.append(numberText);

    const clientCell = document.createElement("td");
    const client = document.createElement("span");
    client.className = "client-cell";
    const avatar = document.createElement("i");
    avatar.textContent = initials;
    const details = document.createElement("span");
    const name = document.createElement("span");
    name.textContent = clientName;
    const emailText = document.createElement("small");
    emailText.textContent = email;
    details.append(name, emailText);
    client.append(avatar, details);
    clientCell.append(client);

    const amountCell = document.createElement("td");
    amountCell.className = "amount-cell";
    amountCell.textContent = `${formatInvoiceAmount(amount)}${currency}`;

    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = "status-pill status-pending";
    status.textContent = "• Pendente";
    statusCell.append(status);

    const dueDateCell = document.createElement("td");
    dueDateCell.textContent = new Intl.DateTimeFormat("pt-AO", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(new Date(`${invoiceDueDate.value}T00:00:00`));

    const actionCell = document.createElement("td");
    const action = document.createElement("a");
    action.href = "#invoices";
    action.textContent = "Visualizar factura";
    actionCell.append(action);

    const menuCell = document.createElement("td");
    const menu = document.createElement("button");
    menu.className = "row-menu";
    menu.type = "button";
    menu.setAttribute("aria-label", `Mais opções para ${invoiceNumber}`);
    menu.textContent = "···";
    menuCell.append(menu);

    row.append(
        checkboxCell,
        numberCell,
        clientCell,
        amountCell,
        statusCell,
        dueDateCell,
        actionCell,
        menuCell
    );
    invoiceRows.prepend(row);
    invoiceDialog.close();
    filterInvoices();
    const emailNotice = invoiceForm.querySelector('[name="sendEmail"]').checked
        ? " O envio por e-mail ainda não está configurado."
        : "";
    showToast(`Factura ${invoiceNumber} adicionada à lista.${emailNotice}`);
});

document.getElementById("filterButton").addEventListener("click", function () {
    showToast("Use as separadores de estado ou a pesquisa para filtrar facturas.");
});

document.getElementById("mobileMenu").addEventListener("click", function (event) {
    const isOpen = document.getElementById("sidebar").classList.toggle("is-open");
    event.currentTarget.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-link[href^='#']").forEach(function (link) {
    link.addEventListener("click", function (event) {
        if (link.hash === "#dashboard") {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: "auto" });
        }

        if (link.hash !== "#dashboard" && link.hash !== "#invoices") {
            showToast("Esta secção estará disponível em breve.");
        }
        if (window.innerWidth <= 820) {
            document.getElementById("sidebar").classList.remove("is-open");
            document.getElementById("mobileMenu").setAttribute("aria-expanded", "false");
        }
    });
});

document.querySelectorAll(".collection-action, tbody a").forEach(function (link) {
    link.addEventListener("click", function (event) {
        if (link.getAttribute("href") !== "#invoices") {
            event.preventDefault();
            showToast("Os detalhes da factura serão ligados ao sistema de faturação.");
        }
    });
});
