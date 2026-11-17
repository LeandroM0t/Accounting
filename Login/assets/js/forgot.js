const recoveryForm = document.getElementById("recoveryForm");
const recoveryEmail = document.getElementById("recoveryEmail");
const recoveryMessage = document.getElementById("recoveryMessage");

recoveryEmail.addEventListener("invalid", function () {
    recoveryEmail.setCustomValidity(
        recoveryEmail.validity.valueMissing
            ? "Insira o seu email primeiro para prosseguir."
            : ""
    );
});

recoveryEmail.addEventListener("input", function () {
    recoveryEmail.setCustomValidity("");
    recoveryMessage.textContent = "";
});

recoveryForm.addEventListener("submit", function (event) {
    event.preventDefault();
    window.location.href = "recover.html";
});
