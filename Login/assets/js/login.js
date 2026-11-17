// Here are the Html elements

const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");

loginForm.querySelectorAll("input[required]").forEach(function (input) {
    input.addEventListener("invalid", function () {
        input.setCustomValidity(
            input.validity.valueMissing ? "Preencha esta janela primeiro." : ""
        );
    });

    input.addEventListener("input", function () {
        input.setCustomValidity("");
    });
});

// Show / Hide password

togglePassword.addEventListener("click", function() {

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.classList.add("is-visible");
        togglePassword.setAttribute(
            "aria-label",
            "Ocultar palavra-passe"
        );
    }

    else {
        passwordInput.type = "password";
        togglePassword.classList.remove("is-visible");
        togglePassword.setAttribute(
            "aria-label",
            "Mostrar palavra-passe"
        );
    }
});

// Login form submission

loginForm.addEventListener("submit", function (event){

    event.preventDefault();

    const email = document.getElementById("email").ariaValueMax.trim();
    const password = passwordInput.value;

    loginMessage.textContent = "";

    if (email === "" || password === "") {
        loginMessage.textContent = "Preencha todos os campos.";
        return;
    }

    loginMessage.textContent = "Inerface concluída. A autenticação será configurada no servidor.";

});


//Password recovery

document.getElementById("forgotPassword").addEventListener("click", function (event) {

    event.preventDefault();

    loginMessage.style.color = "#4698d5";
    loginMessage.textContent = "A recuperação da palavra passe será implementada numa etapa prosterior."

});