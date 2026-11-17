const newPasswordForm = document.getElementById("newPasswordForm");
const newPasswordInput = document.getElementById("newPassword");
const confirmPasswordInput = document.getElementById("confirmPassword");
const newPasswordMessage = document.getElementById("newPasswordMessage");
const passwordRules = {
    length: (value) => value.length >= 8,
    case: (value) => /[a-z]/.test(value) && /[A-Z]/.test(value),
    "number-special": (value) => /\d/.test(value) && /[^A-Za-z0-9]/.test(value)
};

function updatePasswordRules() {
    const value = newPasswordInput.value;
    newPasswordInput.setCustomValidity("");

    Object.entries(passwordRules).forEach(function ([rule, validate]) {
        const ruleElement = document.querySelector(`[data-rule="${rule}"]`);
        const isValid = validate(value);
        ruleElement.classList.toggle("is-valid", isValid);
        ruleElement.querySelector("span").textContent = isValid ? "✓" : "";
    });

    confirmPasswordInput.setCustomValidity(
        confirmPasswordInput.value && confirmPasswordInput.value !== value
            ? "As palavras-passe não coincidem."
            : ""
    );
}

document.querySelectorAll(".password-toggle").forEach(function (toggle) {
    toggle.addEventListener("click", function () {
        const target = document.getElementById(toggle.dataset.passwordTarget);
        const isVisible = target.type === "password";

        target.type = isVisible ? "text" : "password";
        toggle.classList.toggle("is-visible", isVisible);
        toggle.setAttribute(
            "aria-label",
            isVisible ? "Ocultar palavra-passe" : "Mostrar palavra-passe"
        );
    });
});

newPasswordInput.addEventListener("input", updatePasswordRules);
confirmPasswordInput.addEventListener("input", updatePasswordRules);

[newPasswordInput, confirmPasswordInput].forEach(function (input) {
    input.addEventListener("invalid", function () {
        input.setCustomValidity(
            input.validity.valueMissing ? "Insira a palavra-passe primeiro." : ""
        );
    });
});

newPasswordForm.addEventListener("submit", function (event) {
    event.preventDefault();
    updatePasswordRules();

    const meetsRequirements = Object.values(passwordRules).every((validate) =>
        validate(newPasswordInput.value)
    );

    if (!meetsRequirements) {
        newPasswordInput.setCustomValidity(
            "A palavra-passe não cumpre todos os requisitos."
        );
        newPasswordInput.reportValidity();
        return;
    }

    if (newPasswordInput.value !== confirmPasswordInput.value) {
        confirmPasswordInput.setCustomValidity("As palavras-passe não coincidem.");
        confirmPasswordInput.reportValidity();
        return;
    }

    newPasswordMessage.classList.add("is-info");
    newPasswordMessage.textContent =
        "A alteração da palavra-passe ainda não está configurada no servidor.";
});
