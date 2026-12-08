const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");
const loginSubmitButton = document.getElementById("loginSubmitButton");
const setupButton = document.getElementById("setupFirstAdmin");
const bootstrapDialog = document.getElementById("bootstrapDialog");
const bootstrapForm = document.getElementById("bootstrapForm");
const bootstrapMessage = document.getElementById("bootstrapMessage");
const offlineWorkspaceLink = document.getElementById("openOfflineWorkspace");
const localHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

offlineWorkspaceLink.hidden = window.location.protocol !== "file:"
    && !localHosts.has(window.location.hostname.toLowerCase());

function showMessage(element, message) {
    const text = message === "Failed to fetch"
        ? "Não foi possível contactar o servidor. Verifique a ligação e tente novamente."
        : typeof message === "string" ? message.trim() : "";
    element.textContent = text ? window.finoraTranslate?.(text) || text : "";
    element.hidden = !text;
    element.classList.toggle("is-info", false);
}

function setButtonLoading(button, isLoading, loadingText) {
    if (isLoading) {
        button.dataset.idleText ??= button.textContent;
        button.textContent = window.finoraTranslate?.(loadingText) || loadingText;
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        return;
    }

    button.textContent = button.dataset.idleText || button.textContent;
    button.disabled = false;
    button.removeAttribute("aria-busy");
}

function redirectAfterLogin(user) {
    const requestedPage = new URLSearchParams(window.location.search).get("next");
    if (requestedPage && requestedPage.startsWith("/") && !requestedPage.startsWith("//")) {
        window.location.assign(requestedPage);
        return;
    }
    window.location.assign(user.clientId ? "../Admin/Faturacao/client-portal.html" : "../Admin/Faturacao/dashboard.html");
}

async function checkBootstrapAvailability() {
    const status = await window.finoraApi.request("/auth/bootstrap/status");
    setupButton.hidden = !status.available;
}

loginForm.querySelectorAll("input[required]").forEach(function (input) {
    input.addEventListener("invalid", function () {
        input.setCustomValidity(
            input.validity.valueMissing
                ? (window.finoraTranslate?.("Preencha esta janela primeiro.") || "Preencha esta janela primeiro.")
                : "",
        );
    });
    input.addEventListener("input", function () {
        input.setCustomValidity("");
    });
});

togglePassword.addEventListener("click", function () {
    const isVisible = passwordInput.type === "text";
    passwordInput.type = isVisible ? "password" : "text";
    togglePassword.classList.toggle("is-visible", !isVisible);
    togglePassword.setAttribute(
        "aria-label",
        isVisible ? "Mostrar palavra-passe" : "Ocultar palavra-passe",
    );
});

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value;
    loginMessage.textContent = "";
    loginMessage.hidden = true;
    setButtonLoading(loginSubmitButton, true, "A iniciar sessão…");

    try {
        const response = await window.finoraApi.request("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
        redirectAfterLogin(response.user);
    } catch (error) {
        showMessage(loginMessage, error.message);
    } finally {
        setButtonLoading(loginSubmitButton, false);
    }
});

setupButton.addEventListener("click", function () {
    bootstrapMessage.textContent = "";
    bootstrapDialog.showModal();
});

document.getElementById("closeBootstrapDialog").addEventListener("click", function () {
    bootstrapDialog.close();
});

bootstrapDialog.addEventListener("click", function (event) {
    if (event.target === bootstrapDialog) bootstrapDialog.close();
});

bootstrapForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const formData = new FormData(bootstrapForm);
    const request = Object.fromEntries(formData.entries());
    bootstrapMessage.textContent = "";
    bootstrapMessage.hidden = true;
    const submitButton = bootstrapForm.querySelector('button[type="submit"]');
    setButtonLoading(submitButton, true, "A criar administrador…");

    try {
        const response = await window.finoraApi.request("/auth/bootstrap", {
            method: "POST",
            body: JSON.stringify(request),
        });
        redirectAfterLogin(response.user);
    } catch (error) {
        showMessage(bootstrapMessage, error.message);
    } finally {
        setButtonLoading(submitButton, false);
    }
});

checkBootstrapAvailability().catch((error) => {
    showMessage(loginMessage, error.message);
});
