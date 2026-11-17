const invoiceRows = document.getElementById("invoiceRows");
const invoiceSearch = document.getElementById("invoiceSearch");
const globalSearch = document.getElementById("globalSearch");
const tableCount = document.getElementById("tableCount");
const pageToast = document.getElementById("pageToast");
const invoiceDialog = document.getElementById("invoiceDialog");
const invoiceForm = document.getElementById("invoiceForm");
const companySwitcher = document.getElementById("companySwitcher");
const companyMenu = document.getElementById("companyMenu");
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

companySwitcher.addEventListener("click", function () {
    const isOpening = companyMenu.hidden;
    companyMenu.hidden = !isOpening;
    companySwitcher.setAttribute("aria-expanded", String(isOpening));
});

document.getElementById("manageCompanies").addEventListener("click", function () {
    closeCompanyMenu();
    showToast("A gestão de empresas estará disponível em breve.");
});

document.addEventListener("click", function (event) {
    if (!event.target.closest(".company-menu")) {
        closeCompanyMenu();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !companyMenu.hidden) {
        closeCompanyMenu();
        companySwitcher.focus();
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
    invoiceDialog.showModal();
});

invoiceForm.addEventListener("submit", function (event) {
    if (event.submitter?.id !== "saveInvoice") return;
    event.preventDefault();

    const formData = new FormData(invoiceForm);
    const clientName = String(formData.get("client")).trim();
    const email = String(formData.get("email")).trim();
    const amount = Number(formData.get("amount"));
    const invoiceNumber = `INV-2026-${1049 + invoiceRows.querySelectorAll("tr").length - 6}`;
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
    amountCell.textContent = `${amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}Kz`;

    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = "status-pill status-pending";
    status.textContent = "• Pendente";
    statusCell.append(status);

    const dueDateCell = document.createElement("td");
    dueDateCell.textContent = "—";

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
    invoiceForm.reset();
    invoiceDialog.close();
    filterInvoices();
    showToast(`Factura ${invoiceNumber} adicionada à lista.`);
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

document.querySelectorAll(".collection-action, .invoices-heading > a, tbody a").forEach(
    function (link) {
        link.addEventListener("click", function (event) {
            if (link.getAttribute("href") !== "#invoices") {
                event.preventDefault();
                showToast("Os detalhes da factura serão ligados ao sistema de faturação.");
            }
        });
    }
);
