RefundFlow.initTheme();

const loginForm = document.getElementById("login-form");
const btnEntrar = document.getElementById("btn-entrar");
const campoEmail = document.getElementById("email");
const campoSenha = document.getElementById("senha");
const erroMsg = document.getElementById("erro-msg");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const email = campoEmail.value.trim();
  const senha = campoSenha.value.trim();

  campoEmail.classList.remove("input-erro");
  campoSenha.classList.remove("input-erro");
  erroMsg.textContent = "";
  erroMsg.classList.remove("success-msg");

  if (!email && !senha) {
    erroMsg.textContent = "Preencha o e-mail e a senha.";
    campoEmail.classList.add("input-erro");
    campoSenha.classList.add("input-erro");
    return;
  }

  if (!email) {
    erroMsg.textContent = "Preencha o campo de e-mail.";
    campoEmail.classList.add("input-erro");
    return;
  }

  if (!senha) {
    erroMsg.textContent = "Preencha o campo de senha.";
    campoSenha.classList.add("input-erro");
    return;
  }

  btnEntrar.textContent = "Entrando...";
  btnEntrar.disabled = true;
  erroMsg.textContent = "Acesso liberado. Redirecionando...";
  erroMsg.classList.add("success-msg");

  setTimeout(() => {
    window.location.href = "dashboard.html";
  }, 700);
});
