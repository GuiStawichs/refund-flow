RefundFlow.initTheme();

const form = document.getElementById("form-reembolso");
const mensagem = document.getElementById("mensagem-form");
const inputComprovante = document.getElementById("comprovante");
const filePreview = document.getElementById("file-preview");

inputComprovante.addEventListener("change", () => {
  const file = inputComprovante.files[0];
  filePreview.textContent = file ? `Arquivo selecionado: ${file.name}` : "Nenhum comprovante selecionado.";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const colaborador = document.getElementById("colaborador").value.trim();
  const categoria = document.getElementById("categoria").value;
  const data = document.getElementById("data").value;
  const valor = document.getElementById("valor").value.trim();
  const descricao = document.getElementById("descricao").value.trim();
  const arquivo = inputComprovante.files[0];

  mensagem.textContent = "";
  mensagem.classList.remove("success-msg");

  if (!colaborador || !categoria || !data || !valor || !descricao) {
    mensagem.textContent = "Preencha todos os campos obrigatórios antes de salvar.";
    return;
  }

  if (Number(valor) <= 0) {
    mensagem.textContent = "Informe um valor maior que zero.";
    return;
  }

  let comprovante = null;
  let comprovanteNome = "";
  let comprovanteTipo = "";

  try {
    if (arquivo) {
      comprovante = await RefundFlow.readFileAsDataUrl(arquivo);
      comprovanteNome = arquivo.name;
      comprovanteTipo = arquivo.type || "application/octet-stream";
    }
  } catch {
    mensagem.textContent = "Não foi possível ler o comprovante.";
    return;
  }

  const novoReembolso = {
    id: RefundFlow.createId(),
    colaborador,
    categoria,
    data,
    valor: Number(valor),
    descricao,
    status: "Pendente",
    createdAt: new Date().toISOString(),
    comprovante,
    comprovanteNome,
    comprovanteTipo,
  };

  const reembolsos = RefundFlow.getReembolsos();
  reembolsos.push(novoReembolso);
  RefundFlow.saveReembolsos(reembolsos);

  mensagem.textContent = "Reembolso salvo com sucesso!";
  mensagem.classList.add("success-msg");

  setTimeout(() => {
    window.location.href = "dashboard.html";
  }, 800);
});
