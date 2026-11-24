const clientUserRows = document.getElementById("clientUserRows");
const clientUsersCount = document.getElementById("clientUsersCount");
const clientUsersFeedback = document.getElementById("clientUsersFeedback");
const clientUserSearch = document.getElementById("clientUserSearch");
const clientUserDialog = document.getElementById("clientUserDialog");
const clientUserForm = document.getElementById("clientUserForm");
const clientUserClient = document.getElementById("clientUserClient");
const clientUserName = document.getElementById("clientUserName");
const clientUserEmail = document.getElementById("clientUserEmail");
const clientUserPassword = document.getElementById("clientUserPassword");
const clientUserFormFeedback = document.getElementById("clientUserFormFeedback");
let clientUsers = [];

function setFeedback(element, message, isError = false) {
    element.textContent = window.finoraTranslate?.(message) || message;
    element.classList.toggle("is-error", isError);
}

function renderClientUsers() {
    const query = clientUserSearch.value.trim().toLocaleLowerCase();
    const visibleUsers = clientUsers.filter((user) =>
        `${user.fullName} ${user.email} ${user.clientName}`.toLocaleLowerCase().includes(query),
    );
    const rows = visibleUsers.map((user) => {
        const row = document.createElement("tr");
        row.dataset.userId = String(user.id);
        const identityCell = document.createElement("td");
        const identity = document.createElement("span");
        identity.className = "client-cell";
        const initials = document.createElement("i");
        initials.textContent = user.fullName.trim().split(/\s+/).slice(0, 2)
            .map((part) => part[0] || "").join("").toLocaleUpperCase();
        const details = document.createElement("span");
        const name = document.createElement("strong");
        name.textContent = user.fullName;
        const email = document.createElement("small");
        email.textContent = user.email;
        details.append(name, email);
        identity.append(initials, details);
        identityCell.append(identity);

        const clientCell = document.createElement("td");
        clientCell.textContent = user.clientName;
        const statusCell = document.createElement("td");
        const status = document.createElement("span");
        status.className = "status-pill status-paid";
        status.textContent = window.finoraTranslate?.("Activo") || "Activo";
        statusCell.append(status);
        const createdCell = document.createElement("td");
        createdCell.textContent = new Intl.DateTimeFormat(
            document.documentElement.lang || "pt-AO",
            { dateStyle: "medium" },
        ).format(new Date(user.createdAt));
        const actionsCell = document.createElement("td");
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "user-edit-button";
        deleteButton.dataset.deleteUser = String(user.id);
        deleteButton.textContent = window.finoraTranslate?.("Revogar acesso") || "Revogar acesso";
        deleteButton.setAttribute("aria-label", `${deleteButton.textContent}: ${user.fullName}`);
        actionsCell.append(deleteButton);
        row.append(identityCell, clientCell, statusCell, createdCell, actionsCell);
        return row;
    });

    clientUserRows.replaceChildren(...rows);
    clientUsersCount.textContent = String(clientUsers.length);
    if (!clientUsers.length) {
        setFeedback(clientUsersFeedback, "Ainda não existem utilizadores de clientes.");
    } else {
        setFeedback(clientUsersFeedback, `${visibleUsers.length} utilizador(es) apresentados.`);
    }
}

async function loadClientUsers() {
    setFeedback(clientUsersFeedback, "A carregar utilizadores…");
    const [usersPayload, clientsPayload] = await Promise.all([
        window.finoraApi.request("/client-users"),
        window.finoraApi.request("/client-users/clients"),
    ]);
    clientUsers = usersPayload.data;
    const options = clientsPayload.data.map((client) => {
        const option = document.createElement("option");
        option.value = String(client.id);
        option.textContent = client.name;
        return option;
    });
    clientUserClient.replaceChildren(...options);
    document.getElementById("createClientUserButton").disabled = options.length === 0;
    if (!options.length) {
        setFeedback(clientUsersFeedback, "Adicione primeiro um cliente para criar uma conta de portal.");
    }
    renderClientUsers();
}

document.getElementById("createClientUserButton").addEventListener("click", function () {
    clientUserForm.reset();
    clientUserFormFeedback.textContent = "";
    clientUserDialog.showModal();
    clientUserName.focus();
});

document.getElementById("closeClientUserDialog").addEventListener("click", function () {
    clientUserDialog.close();
});
document.getElementById("cancelClientUserDialog").addEventListener("click", function () {
    clientUserDialog.close();
});
clientUserDialog.addEventListener("click", function (event) {
    if (event.target === clientUserDialog) clientUserDialog.close();
});

clientUserForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const request = {
        clientId: Number(clientUserClient.value),
        fullName: clientUserName.value.trim(),
        email: clientUserEmail.value.trim(),
        password: clientUserPassword.value,
    };
    try {
        const response = await window.finoraApi.request("/client-users", {
            method: "POST",
            body: JSON.stringify(request),
        });
        clientUsers.unshift(response.data);
        clientUserDialog.close();
        renderClientUsers();
    } catch (error) {
        setFeedback(clientUserFormFeedback, error.message, true);
    }
});

clientUserRows.addEventListener("click", async function (event) {
    const button = event.target.closest("[data-delete-user]");
    if (!button) return;
    const user = clientUsers.find((record) => String(record.id) === button.dataset.deleteUser);
    if (!user) return;
    const confirmation = window.finoraTranslate?.(`Revogar o acesso de ${user.fullName}?`)
        || `Revogar o acesso de ${user.fullName}?`;
    if (!window.confirm(confirmation)) return;
    try {
        await window.finoraApi.request(`/client-users/${user.id}`, { method: "DELETE" });
        clientUsers = clientUsers.filter((record) => record.id !== user.id);
        renderClientUsers();
    } catch (error) {
        setFeedback(clientUsersFeedback, error.message, true);
    }
});

clientUserSearch.addEventListener("input", renderClientUsers);
loadClientUsers().catch((error) => setFeedback(clientUsersFeedback, error.message, true));
