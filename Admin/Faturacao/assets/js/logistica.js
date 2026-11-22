
document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    // =====================================
    // CONFIGURATION
    // =====================================

    const STORAGE_KEY = "finora_clients";

    const PAGE_SIZE = 8;

    let currentPage = 1;
    let currentFilter = "all";
    let editingClientId = null;
    let toastTimer;


    // =====================================
    // DOM ELEMENTS
    // =====================================

    const clientDialog = document.getElementById("clientDialog");
    const clientForm = document.getElementById("clientForm");

    const clientRows = document.getElementById("clientRows");

    const clientSearch = document.getElementById("clientSearch");

    const addClientButton = document.getElementById("addClientButton");

    const exportButton = document.getElementById("exportClients");

    const toast = document.getElementById("clientToast");


    // =====================================
    // INITIAL DEMONSTRATION DATA
    // =====================================

    const demoClients = [

        {
            id: "CL001",
            name: "Angola Telecom",
            nif: "5410000010",
            type: "Empresa",
            email: "geral@angolatelecom.ao",
            phone: "+244 923 000 001",
            city: "Luanda",
            address: "Maianga",
            status: "Activo"
        },

        {
            id: "CL002",
            name: "Carlos Manuel",
            nif: "002345678LA012",
            type: "Particular",
            email: "carlos@email.com",
            phone: "+244 923 000 002",
            city: "Luanda",
            address: "Talatona",
            status: "Activo"
        },

        {
            id: "CL003",
            name: "Empresa Exemplo",
            nif: "5410000030",
            type: "Empresa",
            email: "info@exemplo.ao",
            phone: "+244 923 000 003",
            city: "Benguela",
            address: "Centro",
            status: "Inactivo"
        },

        {
            id: "CL004",
            name: "Ministério Exemplo",
            nif: "5000000010",
            type: "Estado",
            email: "info@ministerio.ao",
            phone: "+244 222 000 001",
            city: "Luanda",
            address: "Ingombota",
            status: "Activo"
        }

    ];


    // =====================================
    // STORAGE
    // =====================================

    function loadClients() {

        try {

            const stored = localStorage.getItem(STORAGE_KEY);

            if (stored === null) {
                return [...demoClients];
            }

            const parsed = JSON.parse(stored);

            return Array.isArray(parsed) ? parsed : [];

        } catch (error) {

            console.error("Erro ao carregar clientes:", error);

            return [];
        }
    }


    let clients = loadClients();


    function saveClients() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(clients)
            );

            return true;

        } catch (error) {

            console.error("Erro ao guardar clientes:", error);

            showToast("Não foi possível guardar os dados.");

            return false;
        }
    }


    // =====================================
    // SECURITY - HTML ESCAPING
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({

                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"

            })[character]
        );

    }


    // =====================================
    // NOTIFICATIONS
    // =====================================

    function showToast(message) {

        toast.textContent = message;

        toast.classList.add("is-visible");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {

            toast.classList.remove("is-visible");

        }, 3000);

    }


    // =====================================
    // DASHBOARD STATISTICS
    // =====================================

    function updateStatistics() {

        const total = clients.length;

        const active = clients.filter(
            client => client.status === "Activo"
        ).length;

        const inactive = clients.filter(
            client => client.status === "Inactivo"
        ).length;

        const companies = clients.filter(
            client => client.type === "Empresa"
        ).length;


        document.getElementById("totalClients").textContent = total;

        document.getElementById("activeClients").textContent = active;

        document.getElementById("inactiveClients").textContent = inactive;

        document.getElementById("companyClients").textContent = companies;

        document.getElementById("clientCount").textContent = total;

    }


    // =====================================
    // FILTER AND SEARCH
    // =====================================

    function getFilteredClients() {

        const search = clientSearch.value
            .trim()
            .toLowerCase();

        return clients.filter(client => {

            const matchesSearch = [

                client.name,
                client.nif,
                client.email,
                client.phone,
                client.city,
                client.address

            ].some(value =>

                String(value || "")
                    .toLowerCase()
                    .includes(search)

            );


            const matchesFilter =
                currentFilter === "all" ||
                client.status === currentFilter;


            return matchesSearch && matchesFilter;

        });

    }


    // =====================================
    // CLIENT TABLE
    // =====================================

    function renderClients() {

        const filteredClients = getFilteredClients();

        const totalPages = Math.max(
            1,
            Math.ceil(filteredClients.length / PAGE_SIZE)
        );

        currentPage = Math.min(currentPage, totalPages);

        const start = (currentPage - 1) * PAGE_SIZE;

        const pageClients = filteredClients.slice(
            start,
            start + PAGE_SIZE
        );


        if (pageClients.length === 0) {

            clientRows.innerHTML = `
                <tr>
                    <td colspan="6" class="client-empty">
                        Não foram encontrados clientes.
                    </td>
                </tr>
            `;

        } else {

            clientRows.innerHTML = pageClients.map(client => {

                const initials = client.name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map(word => word.charAt(0))
                    .join("")
                    .toUpperCase();


                const statusClass =
                    client.status === "Activo"
                        ? "active"
                        : "inactive";


                return `

                    <tr>

                        <td>

                            <span class="client-cell">

                                <i>${escapeHTML(initials)}</i>

                                <span>

                                    ${escapeHTML(client.name)}

                                    <small>
                                        ${escapeHTML(
                                            client.email || "Sem endereço electrónico"
                                        )}
                                    </small>

                                </span>

                            </span>

                        </td>


                        <td>
                            ${escapeHTML(client.nif)}
                        </td>


                        <td>
                            ${escapeHTML(client.phone || "—")}
                        </td>


                        <td>
                            ${escapeHTML(client.type)}
                        </td>


                        <td>

                            <span class="client-status ${statusClass}">
                                ${escapeHTML(client.status)}
                            </span>

                        </td>


                        <td>

                            <div class="client-actions">

                                <button
                                    type="button"
                                    data-action="edit"
                                    data-id="${escapeHTML(client.id)}"
                                    aria-label="Editar ${escapeHTML(client.name)}"
                                    title="Editar">
                                    ✎
                                </button>


                                <button
                                    type="button"
                                    class="delete-client"
                                    data-action="delete"
                                    data-id="${escapeHTML(client.id)}"
                                    aria-label="Eliminar ${escapeHTML(client.name)}"
                                    title="Eliminar">
                                    ×
                                </button>

                            </div>

                        </td>

                    </tr>

                `;

            }).join("");

        }


        // FOOTER

        const firstRecord = filteredClients.length
            ? start + 1
            : 0;

        const lastRecord = Math.min(
            start + PAGE_SIZE,
            filteredClients.length
        );


        document.getElementById("clientTableCount").textContent =

            `Mostrando ${firstRecord}–${lastRecord} de ${filteredClients.length} clientes`;


        document.getElementById("clientPageInfo").textContent =

            `Página ${currentPage} de ${totalPages}`;


        document.getElementById("previousClients").disabled =
            currentPage === 1;

        document.getElementById("nextClients").disabled =
            currentPage === totalPages;


        updateStatistics();

    }


    // =====================================
    // OPEN REGISTRATION DIALOG
    // =====================================

    function openClientDialog(client = null) {

        clientForm.reset();

        editingClientId = client ? client.id : null;

        document.getElementById("clientDialogTitle").textContent =

            client ? "Editar cliente" : "Novo cliente";


        document.getElementById("clientStatus").value = "Activo";


        if (client) {

            document.getElementById("clientName").value =
                client.name;

            document.getElementById("clientNif").value =
                client.nif;

            document.getElementById("clientType").value =
                client.type;

            document.getElementById("clientEmail").value =
                client.email || "";

            document.getElementById("clientPhone").value =
                client.phone || "";

            document.getElementById("clientCity").value =
                client.city || "";

            document.getElementById("clientAddress").value =
                client.address || "";

            document.getElementById("clientStatus").value =
                client.status;

        }


        clientDialog.showModal();

        document.getElementById("clientName").focus();

    }


    function closeClientDialog() {

        clientDialog.close();

        clientForm.reset();

        editingClientId = null;

    }


    // =====================================
    // NEW CLIENT
    // =====================================

    addClientButton.addEventListener("click", () => {

        openClientDialog();

    });


    document.getElementById("closeClientDialog")
        .addEventListener("click", closeClientDialog);


    document.getElementById("cancelClient")
        .addEventListener("click", closeClientDialog);


    // =====================================
    // SAVE CLIENT
    // =====================================

    clientForm.addEventListener("submit", event => {

        event.preventDefault();


        const client = {

            id: editingClientId || (
                "CL" + Date.now()
            ),

            name: document.getElementById("clientName")
                .value.trim(),

            nif: document.getElementById("clientNif")
                .value.trim(),

            type: document.getElementById("clientType")
                .value,

            email: document.getElementById("clientEmail")
                .value.trim(),

            phone: document.getElementById("clientPhone")
                .value.trim(),

            city: document.getElementById("clientCity")
                .value.trim(),

            address: document.getElementById("clientAddress")
                .value.trim(),

            status: document.getElementById("clientStatus")
                .value

        };


        // REQUIRED FIELDS

        if (!client.name || !client.nif) {

            showToast("Preencha o nome e o NIF.");

            return;

        }


        // DUPLICATE NIF VALIDATION

        const duplicateNif = clients.some(existing =>

            existing.nif.toLowerCase() ===
                client.nif.toLowerCase() &&

            existing.id !== editingClientId

        );


        if (duplicateNif) {

            showToast("Já existe um cliente com este NIF.");

            document.getElementById("clientNif").focus();

            return;

        }


        // UPDATE OR INSERT

        if (editingClientId) {

            const index = clients.findIndex(
                existing => existing.id === editingClientId
            );

            if (index !== -1) {

                clients[index] = client;

            }

        } else {

            clients.unshift(client);

        }


        if (!saveClients()) return;

        closeClientDialog();

        currentPage = 1;

        renderClients();

        showToast(

            editingClientId
                ? "Cliente actualizado com sucesso."
                : "Cliente registado com sucesso."

        );

    });


    // =====================================
    // EDIT AND DELETE
    // =====================================

    clientRows.addEventListener("click", event => {

        const button = event.target.closest(
            "button[data-action]"
        );

        if (!button) return;


        const id = button.dataset.id;

        const action = button.dataset.action;


        const client = clients.find(
            item => item.id === id
        );

        if (!client) return;


        // EDIT

        if (action === "edit") {

            openClientDialog(client);

        }


        // DELETE

        if (action === "delete") {

            const confirmed = confirm(

                `Deseja realmente eliminar o cliente "${client.name}"?`

            );


            if (!confirmed) return;


            const previousClients = clients;

            clients = clients.filter(
                item => item.id !== id
            );


            if (!saveClients()) {

                clients = previousClients;

                return;

            }


            renderClients();

            showToast("Cliente eliminado com sucesso.");

        }

    });


    // =====================================
    // SEARCH
    // =====================================

    clientSearch.addEventListener("input", () => {

        currentPage = 1;

        renderClients();

    });


    // =====================================
    // FILTER TABS
    // =====================================

    document.querySelectorAll(
        ".clients-toolbar .tab-button"
    ).forEach(button => {

        button.addEventListener("click", () => {

            document.querySelectorAll(
                ".clients-toolbar .tab-button"
            ).forEach(tab => {

                tab.classList.remove("is-active");

            });


            button.classList.add("is-active");

            currentFilter = button.dataset.filter;

            currentPage = 1;

            renderClients();

        });

    });


    // =====================================
    // PAGINATION
    // =====================================

    document.getElementById("previousClients")
        .addEventListener("click", () => {

            if (currentPage > 1) {

                currentPage--;

                renderClients();

            }

        });


    document.getElementById("nextClients")
        .addEventListener("click", () => {

            const totalPages = Math.ceil(
                getFilteredClients().length / PAGE_SIZE
            );

            if (currentPage < totalPages) {

                currentPage++;

                renderClients();

            }

        });


    // =====================================
    // EXPORT CLIENTS TO CSV
    // =====================================

    exportButton.addEventListener("click", () => {

        if (clients.length === 0) {

            showToast("Não existem clientes para exportar.");

            return;

        }


        const columns = [

            ["Código", "id"],
            ["Nome", "name"],
            ["NIF", "nif"],
            ["Tipo", "type"],
            ["Email", "email"],
            ["Telefone", "phone"],
            ["Cidade", "city"],
            ["Endereço", "address"],
            ["Estado", "status"]

        ];


        function csvValue(value) {

            let text = String(value ?? "");

            // Protect spreadsheet exports from formula injection.

            if (/^[\s]*[=+\-@\t\r]/.test(text)) {

                text = "'" + text;

            }

            return '"' + text.replace(/"/g, '""') + '"';

        }


        const rows = [

            columns.map(column =>
                csvValue(column[0])
            ).join(";"),

            ...clients.map(client =>

                columns.map(column =>

                    csvValue(client[column[1]])

                ).join(";")

            )

        ];


        const csv = "\uFEFF" + rows.join("\r\n");

        const blob = new Blob(
            [csv],
            { type: "text/csv;charset=utf-8;" }
        );


        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "Finora_Clientes.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);

        showToast("Exportação concluída.");

    });


    // =====================================
    // INITIALIZE
    // =====================================

    renderClients();

});
