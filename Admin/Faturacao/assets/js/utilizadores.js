const dashboardShell = document.querySelector(".dashboard-shell");
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
const mobileMenu = document.getElementById("mobileMenu");
const companySwitcher = document.getElementById("companySwitcher");
const companyMenu = document.getElementById("companyMenu");
const settingsMenuToggle = document.getElementById("settingsMenuToggle");
const settingsSubmenu = document.getElementById("settingsSubmenu");
const userRows = document.getElementById("userRows");
const userSearch = document.getElementById("userSearch");
const globalSearch = document.getElementById("globalSearch");
const usersCount = document.getElementById("usersCount");
const userDialog = document.getElementById("userDialog");
const userForm = document.getElementById("userForm");
const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");
const userPassword = document.getElementById("userPassword");
const userRole = document.getElementById("userRole");
const pageToast = document.getElementById("pageToast");
const roleGrid = document.getElementById("roleGrid");
const dialogUserList = document.getElementById("dialogUserList");
const dialogProfileList = document.getElementById("dialogProfileList");
const profileDialog = document.getElementById("profileDialog");
const profileForm = document.getElementById("profileForm");
const profileName = document.getElementById("profileName");
const profileDescription = document.getElementById("profileDescription");
const profileAccess = document.getElementById("profileAccess");
const deleteRecordDialog = document.getElementById("deleteRecordDialog");
const profileReassignmentField = document.getElementById("profileReassignmentField");
const profileReassignment = document.getElementById("profileReassignment");
let activeStatus = "all";
let editingRow = null;
let editingProfile = null;
let deletingRecord = null;
let toastTimer;
let nextRecordId = 1;

function showToast(message) {
    pageToast.textContent = message;
    pageToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        pageToast.classList.remove("is-visible");
    }, 2800);
}

function closeCompanyMenu() {
    companyMenu.hidden = true;
    companySwitcher.setAttribute("aria-expanded", "false");
}

function closeSettingsMenu() {
    settingsSubmenu.hidden = true;
    settingsMenuToggle.setAttribute("aria-expanded", "false");
}

function updateCounts() {
    const rows = [...userRows.querySelectorAll("tr")];
    const activeCount = rows.filter((row) => row.dataset.status === "active").length;
    const pendingCount = rows.length - activeCount;

    document.getElementById("totalUsers").textContent = String(rows.length);
    document.getElementById("activeUsers").textContent = String(activeCount);
    document.getElementById("pendingUsers").textContent = String(pendingCount);
    document.getElementById("usersBadge").textContent = String(rows.length);
}

function filterUsers() {
    const query = userSearch.value.trim().toLocaleLowerCase();
    let visibleCount = 0;

    userRows.querySelectorAll("tr").forEach(function (row) {
        const statusMatches = activeStatus === "all" || row.dataset.status === activeStatus;
        const queryMatches = row.textContent.toLocaleLowerCase().includes(query);
        const isVisible = statusMatches && queryMatches;
        row.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
    });

    usersCount.textContent = `A mostrar ${visibleCount} de ${userRows.rows.length} utilizadores`;
}

function getInitials(name) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toLocaleUpperCase())
        .join("");
}

function updateRow(row, name, email, role) {
    row.dataset.userId ||= String(nextRecordId++);
    row.dataset.name = name;
    row.dataset.email = email;
    row.dataset.role = role;
    const identity = row.querySelector(".client-cell > span");
    row.querySelector(".client-cell > i").textContent = getInitials(name);
    identity.querySelector("strong").textContent = name;
    identity.querySelector("small").textContent = email;
    row.children[1].textContent = role;
}

function getProfiles() {
    return [...roleGrid.querySelectorAll(".role-card")].map(function (card) {
        card.dataset.profileId ||= String(nextRecordId++);
        return card;
    });
}

function syncUserRoles(selectedRole) {
    const roles = getProfiles().map((card) => card.dataset.profile);
    userRole.replaceChildren(...roles.map(function (role) {
        const option = document.createElement("option");
        option.value = role;
        option.textContent = role;
        return option;
    }));
    userRole.value = roles.includes(selectedRole) ? selectedRole : roles[0];
}

function createPendingRow(name, email, role) {
    const row = document.createElement("tr");
    row.dataset.userId = String(nextRecordId++);
    row.dataset.status = "pending";
    const identityCell = document.createElement("td");
    const identity = document.createElement("span");
    identity.className = "client-cell";
    const initials = document.createElement("i");
    initials.textContent = getInitials(name);
    const details = document.createElement("span");
    const fullName = document.createElement("strong");
    fullName.textContent = name;
    const address = document.createElement("small");
    address.textContent = email;
    details.append(fullName, address);
    identity.append(initials, details);
    identityCell.append(identity);

    const roleCell = document.createElement("td");
    roleCell.textContent = role;
    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = "status-pill status-pending";
    status.textContent = "Convite pendente";
    statusCell.append(status);
    const activityCell = document.createElement("td");
    activityCell.textContent = "Convite enviado agora";
    const actionCell = document.createElement("td");
    const editButton = document.createElement("button");
    editButton.className = "user-edit-button";
    editButton.type = "button";
    editButton.textContent = "Editar";
    actionCell.append(editButton);

    row.append(identityCell, roleCell, statusCell, activityCell, actionCell);
    updateRow(row, name, email, role);
    return row;
}

function createManagementRecord(id, title, subtitle, actions) {
    const record = document.createElement("div");
    record.className = "management-record";
    record.dataset.recordId = id;
    const details = document.createElement("span");
    details.className = "management-record-details";
    const name = document.createElement("strong");
    name.textContent = title;
    const description = document.createElement("small");
    description.textContent = subtitle;
    details.append(name, description);
    const controls = document.createElement("span");
    controls.className = "management-record-actions";
    actions.forEach(function (action) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = action.className;
        button.dataset.action = action.name;
        button.textContent = action.label;
        button.setAttribute("aria-label", `${action.label}: ${title}`);
        controls.append(button);
    });
    record.append(details, controls);
    return record;
}

function renderDialogUserList() {
    [...userRows.querySelectorAll("tr")].forEach((row) => {
        row.dataset.userId ||= String(nextRecordId++);
    });
    const records = [...userRows.querySelectorAll("tr")].map(function (row) {
        const status = row.dataset.status === "pending" ? "Convite pendente" : "Activo";
        return createManagementRecord(row.dataset.userId, row.dataset.name, `${row.dataset.email} · ${status}`, [
            { name: "edit", label: "Editar", className: "management-edit-button" },
            { name: "delete", label: "Eliminar", className: "management-delete-button" }
        ]);
    });
    dialogUserList.replaceChildren(...records);
    if (records.length === 0) {
        const emptyState = document.createElement("p");
        emptyState.className = "management-empty-state";
        emptyState.textContent = "Ainda não existem utilizadores.";
        dialogUserList.append(emptyState);
    }
}

function renderDialogProfileList() {
    const records = getProfiles().map(function (card) {
        return createManagementRecord(card.dataset.profileId, card.dataset.profile, card.dataset.access, [
            { name: "edit", label: "Editar", className: "management-edit-button" },
            { name: "delete", label: "Eliminar", className: "management-delete-button" }
        ]);
    });
    dialogProfileList.replaceChildren(...records);
    if (records.length === 0) {
        const emptyState = document.createElement("p");
        emptyState.className = "management-empty-state";
        emptyState.textContent = "Ainda não existem perfis.";
        dialogProfileList.append(emptyState);
    }
}

function openUserDialog(row) {
    editingRow = row;
    userForm.reset();
    userPassword.type = "password";
    document.getElementById("toggleUserPassword").textContent = "Mostrar";
    document.getElementById("toggleUserPassword").setAttribute("aria-label", "Mostrar palavra-passe");
    document.getElementById("toggleUserPassword").setAttribute("aria-pressed", "false");
    userPassword.required = !row;
    document.getElementById("userPasswordLabel").textContent = row
        ? "Alterar palavra-passe (opcional)"
        : "Palavra-passe";
    document.getElementById("userPasswordHelp").textContent = row
        ? "Deixe em branco para manter a palavra-passe actual; se alterar, use pelo menos 8 caracteres."
        : "Use pelo menos 8 caracteres. A palavra-passe não será guardada nesta demonstração.";
    renderDialogUserList();
    syncUserRoles(row ? row.dataset.role : "");
    const title = document.getElementById("userDialogTitle");
    const description = document.getElementById("userDialogDescription");
    const submitButton = document.getElementById("saveUser");

    if (row) {
        userName.value = row.dataset.name;
        userEmail.value = row.dataset.email;
        userRole.value = row.dataset.role;
        title.textContent = "Editar utilizador";
        description.textContent = "Actualize os dados e a função deste utilizador.";
        submitButton.textContent = "Guardar alterações";
    } else {
        title.textContent = "Criar utilizador";
        description.textContent = "Preencha os dados para adicionar um utilizador à empresa.";
        submitButton.textContent = "Criar utilizador";
    }

    userDialog.showModal();
    if (row) userName.focus();
}

userEmail.addEventListener("input", function () {
    userEmail.setCustomValidity("");
});

document.getElementById("createUserButton").addEventListener("click", function () {
    openUserDialog(null);
});

document.getElementById("manageUserRoles").addEventListener("click", function () {
    openProfileDialog(null);
});

document.getElementById("toggleUserPassword").addEventListener("click", function (event) {
    const button = event.currentTarget;
    const isVisible = userPassword.type === "text";
    userPassword.type = isVisible ? "password" : "text";
    button.textContent = isVisible ? "Mostrar" : "Ocultar";
    button.setAttribute("aria-label", isVisible ? "Mostrar palavra-passe" : "Ocultar palavra-passe");
    button.setAttribute("aria-pressed", String(!isVisible));
});

document.getElementById("newUserInDialog").addEventListener("click", function () {
    openUserDialog(null);
});

dialogUserList.addEventListener("click", function (event) {
    const action = event.target.closest("[data-action]");
    if (!action) return;
    const record = userRows.querySelector(`tr[data-user-id="${action.closest(".management-record").dataset.recordId}"]`);
    if (!record) return;

    if (action.dataset.action === "edit") {
        openUserDialog(record);
        return;
    }

    deletingRecord = { type: "user", record };
    document.getElementById("deleteRecordTitle").textContent = "Eliminar utilizador?";
    document.getElementById("deleteRecordDescription").textContent =
        `O utilizador "${record.dataset.name}" será removido da empresa.`;
    document.getElementById("confirmDeleteRecord").textContent = "Eliminar utilizador";
    deleteRecordDialog.showModal();
});

document.getElementById("closeUserDialog").addEventListener("click", function () {
    userDialog.close();
});

document.getElementById("cancelUserDialog").addEventListener("click", function () {
    userDialog.close();
});

userDialog.addEventListener("click", function (event) {
    if (event.target === userDialog) {
        userDialog.close();
    }
});

userDialog.addEventListener("close", function () {
    userPassword.value = "";
    userPassword.type = "password";
    document.getElementById("toggleUserPassword").textContent = "Mostrar";
    document.getElementById("toggleUserPassword").setAttribute("aria-label", "Mostrar palavra-passe");
    document.getElementById("toggleUserPassword").setAttribute("aria-pressed", "false");
});

userForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = userName.value.trim();
    const email = userEmail.value.trim();
    const role = userRole.value;
    const isChangingPassword = userPassword.value.length > 0;
    const duplicateEmail = [...userRows.querySelectorAll("tr")].some(function (row) {
        return row !== editingRow && row.dataset.email.toLocaleLowerCase() === email.toLocaleLowerCase();
    });

    if (duplicateEmail) {
        userEmail.setCustomValidity("Este e-mail já tem acesso ou um convite pendente.");
        userEmail.reportValidity();
        return;
    }

    if (editingRow) {
        updateRow(editingRow, name, email, role);
        showToast(isChangingPassword
            ? "Dados actualizados; a palavra-passe não foi guardada. Ligue um serviço seguro de autenticação para alterá-la."
            : "Os dados do utilizador foram actualizados nesta demonstração.");
    } else {
        userRows.prepend(createPendingRow(name, email, role));
        showToast("Utilizador criado nesta demonstração; a palavra-passe não foi guardada num serviço seguro.");
    }

    userDialog.close();
    updateCounts();
    filterUsers();
    renderDialogUserList();
});

function openProfileDialog(card) {
    editingProfile = card;
    profileForm.reset();
    renderDialogProfileList();
    document.getElementById("profileDialogTitle").textContent = card ? "Editar perfil" : "Criar perfil";
    document.getElementById("profileDialogDescription").textContent = card
        ? "Actualize o nome, a descrição e o nível de acesso deste perfil."
        : "Defina um perfil e os módulos a que terá acesso.";
    document.getElementById("saveProfile").textContent = card ? "Guardar alterações" : "Criar perfil";
    if (card) {
        profileName.value = card.dataset.profile;
        profileDescription.value = card.dataset.description;
        profileAccess.value = card.dataset.access;
    }
    profileDialog.showModal();
    if (card) profileName.focus();
}

function createProfileCard(name, description, access) {
    const card = document.createElement("article");
    card.className = "role-card";
    card.dataset.profileId = String(nextRecordId++);
    card.dataset.profile = name;
    card.dataset.description = description;
    card.dataset.access = access;

    const icon = document.createElement("span");
    icon.className = "role-icon role-icon-viewer";
    icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 1.5" /></svg>';
    const copy = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = name;
    const summary = document.createElement("p");
    summary.textContent = description;
    copy.append(title, summary);

    const accessLabel = document.createElement("small");
    accessLabel.textContent = access;
    const actions = document.createElement("div");
    actions.className = "profile-actions";
    const editButton = document.createElement("button");
    editButton.className = "profile-edit-button";
    editButton.type = "button";
    editButton.textContent = "Editar";
    const deleteButton = document.createElement("button");
    deleteButton.className = "profile-delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Eliminar";
    actions.append(editButton, deleteButton);
    card.append(icon, copy, accessLabel, actions);
    return card;
}

document.getElementById("createProfileButton").addEventListener("click", function () {
    openProfileDialog(null);
});

document.getElementById("newProfileInDialog").addEventListener("click", function () {
    openProfileDialog(null);
});

dialogProfileList.addEventListener("click", function (event) {
    const action = event.target.closest("[data-action]");
    if (!action) return;
    const record = getProfiles().find(function (card) {
        return card.dataset.profileId === action.closest(".management-record").dataset.recordId;
    });
    if (!record) return;

    if (action.dataset.action === "edit") {
        openProfileDialog(record);
    } else {
        requestProfileDelete(record);
    }
});

document.getElementById("closeProfileDialog").addEventListener("click", function () {
    profileDialog.close();
});

document.getElementById("cancelProfileDialog").addEventListener("click", function () {
    profileDialog.close();
});

profileName.addEventListener("input", function () {
    profileName.setCustomValidity("");
});

profileDialog.addEventListener("click", function (event) {
    if (event.target === profileDialog) profileDialog.close();
});

profileForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = profileName.value.trim();
    const description = profileDescription.value.trim();
    const access = profileAccess.value;
    const duplicateName = getProfiles().some(function (card) {
        return card !== editingProfile && card.dataset.profile.toLocaleLowerCase() === name.toLocaleLowerCase();
    });

    if (duplicateName) {
        profileName.setCustomValidity("Já existe um perfil com este nome.");
        profileName.reportValidity();
        return;
    }

    profileName.setCustomValidity("");
    let selectedRole = userRole.value;
    if (editingProfile) {
        const previousName = editingProfile.dataset.profile;
        editingProfile.dataset.profile = name;
        editingProfile.dataset.description = description;
        editingProfile.dataset.access = access;
        editingProfile.querySelector("h3").textContent = name;
        editingProfile.querySelector("p").textContent = description;
        editingProfile.querySelector("small").textContent = access;

        if (previousName !== name) {
            userRows.querySelectorAll("tr").forEach(function (row) {
                if (row.dataset.role === previousName) {
                    updateRow(row, row.dataset.name, row.dataset.email, name);
                }
            });
            if (selectedRole === previousName) selectedRole = name;
        }
        showToast("Perfil actualizado nesta demonstração.");
    } else {
        roleGrid.append(createProfileCard(name, description, access));
        showToast("Perfil criado nesta demonstração.");
    }

    syncUserRoles(selectedRole);
    renderDialogProfileList();
    profileDialog.close();
});

function requestProfileDelete(card) {
    const assignedUsers = [...userRows.querySelectorAll("tr")]
        .filter((row) => row.dataset.role === card.dataset.profile);
    deletingRecord = { type: "profile", record: card };
    const remainingProfiles = getProfiles().filter((profile) => profile !== card);
    profileReassignment.replaceChildren(...remainingProfiles.map(function (profile) {
        const option = document.createElement("option");
        option.value = profile.dataset.profile;
        option.textContent = profile.dataset.profile;
        return option;
    }));
    profileReassignmentField.hidden = assignedUsers.length === 0;
    profileReassignment.required = assignedUsers.length > 0;
    document.getElementById("deleteRecordTitle").textContent = "Eliminar perfil?";
    document.getElementById("deleteRecordDescription").textContent = assignedUsers.length > 0
        ? `${assignedUsers.length} utilizador(es) usam "${card.dataset.profile}". Escolha outro perfil para reatribuir antes de eliminar.`
        : `O perfil "${card.dataset.profile}" será removido permanentemente.`;
    document.getElementById("confirmDeleteRecord").textContent = "Eliminar perfil";
    deleteRecordDialog.showModal();
}

roleGrid.addEventListener("click", function (event) {
    const card = event.target.closest(".role-card");
    if (!card) return;

    if (event.target.closest(".profile-edit-button")) {
        openProfileDialog(card);
        return;
    }

    if (!event.target.closest(".profile-delete-button")) return;
    requestProfileDelete(card);
});

document.getElementById("confirmDeleteRecord").addEventListener("click", function () {
    if (!deletingRecord) return;
    const { type, record } = deletingRecord;
    if (type === "profile") {
        const deletedName = record.dataset.profile;
        const assignedUsers = [...userRows.querySelectorAll("tr")]
            .filter((row) => row.dataset.role === deletedName);
        const replacementRole = profileReassignment.value;
        if (assignedUsers.length > 0 && !replacementRole) {
            showToast("Escolha outro perfil para os utilizadores antes de eliminar este perfil.");
            return;
        }
        assignedUsers.forEach(function (row) {
            updateRow(row, row.dataset.name, row.dataset.email, replacementRole);
        });
        record.remove();
        if (editingProfile === record) {
            editingProfile = null;
            profileForm.reset();
            document.getElementById("profileDialogTitle").textContent = "Criar perfil";
            document.getElementById("profileDialogDescription").textContent =
                "Defina um perfil e os módulos a que terá acesso.";
            document.getElementById("saveProfile").textContent = "Criar perfil";
        }
        const selectedRole = userRole.value === deletedName
            ? (replacementRole || "")
            : userRole.value;
        syncUserRoles(selectedRole);
        renderDialogProfileList();
        updateCounts();
        filterUsers();
        renderDialogUserList();
        showToast(assignedUsers.length > 0
            ? `Perfil "${deletedName}" eliminado; os utilizadores foram reatribuídos a "${replacementRole}".`
            : `Perfil "${deletedName}" eliminado nesta demonstração.`);
    } else {
        const deletedName = record.dataset.name;
        record.remove();
        if (editingRow === record) {
            editingRow = null;
            userForm.reset();
            syncUserRoles("");
            document.getElementById("userDialogTitle").textContent = "Criar utilizador";
            document.getElementById("userDialogDescription").textContent =
                "Preencha os dados para adicionar um utilizador à empresa.";
            document.getElementById("saveUser").textContent = "Criar utilizador";
            userPassword.required = true;
            document.getElementById("userPasswordLabel").textContent = "Palavra-passe";
            document.getElementById("userPasswordHelp").textContent =
                "Use pelo menos 8 caracteres. A palavra-passe não será guardada nesta demonstração.";
        }
        updateCounts();
        filterUsers();
        renderDialogUserList();
        showToast(`Utilizador "${deletedName}" eliminado nesta demonstração.`);
    }
    deletingRecord = null;
    profileReassignmentField.hidden = true;
    profileReassignment.required = false;
    deleteRecordDialog.close();
});

deleteRecordDialog.addEventListener("click", function (event) {
    if (event.target === deleteRecordDialog) deleteRecordDialog.close();
});

document.querySelectorAll("[data-user-status]").forEach(function (tab) {
    tab.addEventListener("click", function () {
        activeStatus = tab.dataset.userStatus;
        document.querySelectorAll("[data-user-status]").forEach(function (otherTab) {
            const isSelected = otherTab === tab;
            otherTab.classList.toggle("is-active", isSelected);
            otherTab.setAttribute("aria-selected", String(isSelected));
        });
        filterUsers();
    });
});

userRows.addEventListener("click", function (event) {
    const editButton = event.target.closest(".user-edit-button");
    if (editButton) openUserDialog(editButton.closest("tr"));
});

userSearch.addEventListener("input", filterUsers);
globalSearch.addEventListener("input", function () {
    userSearch.value = globalSearch.value;
    filterUsers();
});

companySwitcher.addEventListener("click", function () {
    const isOpening = companyMenu.hidden;
    companyMenu.hidden = !isOpening;
    companySwitcher.setAttribute("aria-expanded", String(isOpening));
    if (isOpening) closeSettingsMenu();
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
    if (!event.target.closest(".company-menu")) closeCompanyMenu();
    if (!event.target.closest(".settings-menu")) closeSettingsMenu();

    if (window.innerWidth <= 820 && event.target.closest(".side-nav .nav-link")) {
        sidebar.classList.remove("is-open");
        mobileMenu.setAttribute("aria-expanded", "false");
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!companyMenu.hidden) {
        closeCompanyMenu();
        companySwitcher.focus();
    }
    if (!settingsSubmenu.hidden) {
        closeSettingsMenu();
        settingsMenuToggle.focus();
    }
});

sidebarToggle.addEventListener("click", function () {
    const isCollapsed = dashboardShell.classList.toggle("is-sidebar-collapsed");
    const label = isCollapsed ? "Expandir painel" : "Recolher painel";
    sidebarToggle.setAttribute("aria-expanded", String(!isCollapsed));
    sidebarToggle.setAttribute("aria-label", label);
    sidebarToggle.title = label;
    if (isCollapsed) closeCompanyMenu();
});

mobileMenu.addEventListener("click", function () {
    const isOpen = sidebar.classList.toggle("is-open");
    mobileMenu.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".side-nav .nav-link[href^='#']").forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        showToast("Esta secção estará disponível em breve.");
    });
});

updateCounts();
filterUsers();
