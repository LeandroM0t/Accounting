const recoveryForm = document.getElementById("recoveryForm");
const recoveryEmail = document.getElementById("recoveryEmail");
const recoveryMessage = document.getElementById("recoveryMessage");

recoveryEmail.addEventListener("invalid", function () {
    recoveryEmail.setCustomValidity(
        recoveryEmail.validity.valueMissing ? "Preencha esta janela primeiro." : ""
    );
});

recoveryEmail.addEventListener("input", function () {
    recoveryEmail.setCustomValidity("");
    recoveryMessage.textContent = "";
});

recoveryForm.addEventListener("submit", function (event) {
    event.preventDefault();
    recoveryMessage.classList.add("is-info");
    recoveryMessage.textContent =
        "O envio do link de recuperação ainda não está configurado no servidor.";
});
