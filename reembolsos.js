RefundFlow.initTheme();

const corpoTabela = document.getElementById("corpo-tabela-reembolsos");
const filtroNome = document.getElementById("filtro-nome");
const filtroStatus = document.getElementById("filtro-status");
const filtroCategoria = document.getElementById("filtro-categoria");
const filtroData = document.getElementById("filtro-data");
const btnLimparFiltros = document.getElementById("btn-limpar-filtros");
const btnExportarCsv = document.getElementById("btn-exportar-csv");
const contadorResultados = document.getElementById("contador-resultados");
const btnPaginaAnterior = document.getElementById("btn-pagina-anterior");
const btnProximaPagina = document.getElementById("btn-proxima-pagina");
const paginationInfo = document.getElementById("pagination-info");

const modalOverlay = document.getElementById("modal-detalhes-overlay");
const fecharModalBtn = document.getElementById("fechar-modal");
const modalTitulo = document.getElementById("modal-titulo");
const modalConteudo = document.getElementById("modal-conteudo");
const modalComprovante = document.getElementById("modal-comprovante");

let reembolsos = RefundFlow.getReembolsos();
let paginaAtual = 1;
const itensPorPagina = 6;

function getFilteredData() {
  const nomeDigitado = RefundFlow.normalizeText(filtroNome.value);
  const statusSelecionado = filtroStatus.value;
  const categoriaSelecionada = filtroCategoria.value;
  const dataSelecionada = filtroData.value;

  return reembolsos.filter((item) => {
    const nomeConfere = RefundFlow.normalizeText(item.colaborador).includes(nomeDigitado);
    const statusConfere = !statusSelecionado || item.status === statusSelecionado;
    const categoriaConfere = !categoriaSelecionada || item.categoria === categoriaSelecionada;
    const dataConfere = !dataSelecionada || item.data === dataSelecionada;
    return nomeConfere && statusConfere && categoriaConfere && dataConfere;
  }).sort((a, b) => new Date(b.createdAt || b.data) - new Date(a.createdAt || a.data));
}

function updateStatus(id, status) {
  reembolsos = reembolsos.map((item) => item.id === id ? { ...item, status } : item);
  RefundFlow.saveReembolsos(reembolsos);
  aplicarFiltros();
}

function deleteReembolso(id) {
  const alvo = reembolsos.find((item) => item.id === id);
  const confirmado = window.confirm(`Deseja excluir o reembolso de ${alvo?.colaborador || "este colaborador"}?`);
  if (!confirmado) return;

  reembolsos = reembolsos.filter((item) => item.id !== id);
  RefundFlow.saveReembolsos(reembolsos);
  const totalPaginas = Math.max(Math.ceil(getFilteredData().length / itensPorPagina), 1);
  paginaAtual = Math.min(paginaAtual, totalPaginas);
  aplicarFiltros();
}

function openDetails(id) {
  const item = reembolsos.find((row) => row.id === id);
  if (!item) return;

  modalTitulo.textContent = `${item.colaborador} • ${item.categoria}`;
  modalConteudo.innerHTML = `
    <div class="modal-info-item"><span>Colaborador</span><strong>${item.colaborador}</strong></div>
    <div class="modal-info-item"><span>Categoria</span><strong>${item.categoria}</strong></div>
    <div class="modal-info-item"><span>Data</span><strong>${RefundFlow.formatDate(item.data)}</strong></div>
    <div class="modal-info-item"><span>Valor</span><strong>${RefundFlow.formatCurrency(item.valor)}</strong></div>
    <div class="modal-info-item"><span>Status</span><strong>${item.status}</strong></div>
    <div class="modal-info-item"><span>Descrição</span><strong>${item.descricao}</strong></div>
  `;

  if (item.comprovante) {
    const isImage = (item.comprovanteTipo || "").startsWith("image/");
    modalComprovante.innerHTML = `
      <p class="painel-eyebrow">Comprovante anexado</p>
      <div class="comprovante-box">
        ${isImage ? `<img src="${item.comprovante}" alt="Comprovante" class="comprovante-preview" />` : `<div class="comprovante-fallback">Arquivo anexado: ${item.comprovanteNome || "documento"}</div>`}
        <a class="btn-secondary" href="${item.comprovante}" download="${item.comprovanteNome || 'comprovante'}">Baixar comprovante</a>
      </div>
    `;
  } else {
    modalComprovante.innerHTML = '<div class="empty-state compact">Nenhum comprovante anexado a esta solicitação.</div>';
  }

  modalOverlay.classList.remove("hidden");
}

function closeDetails() {
  modalOverlay.classList.add("hidden");
}

function renderTabela(lista) {
  corpoTabela.innerHTML = "";
  contadorResultados.textContent = `${lista.length} resultado${lista.length === 1 ? "" : "s"}`;

  if (!lista.length) {
    corpoTabela.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="empty-state inline">
            <strong>Nenhum reembolso encontrado.</strong>
            <span>Ajuste os filtros ou cadastre uma nova solicitação.</span>
          </div>
        </td>
      </tr>
    `;
    paginationInfo.textContent = "Página 0 de 0";
    btnPaginaAnterior.disabled = true;
    btnProximaPagina.disabled = true;
    return;
  }

  const totalPaginas = Math.max(Math.ceil(lista.length / itensPorPagina), 1);
  paginaAtual = Math.min(paginaAtual, totalPaginas);

  const inicio = (paginaAtual - 1) * itensPorPagina;
  const pagina = lista.slice(inicio, inicio + itensPorPagina);

  pagina.forEach((item) => {
    corpoTabela.insertAdjacentHTML(
      "beforeend",
      `
        <tr>
          <td>${item.colaborador}</td>
          <td>${item.categoria}</td>
          <td>${RefundFlow.formatDate(item.data)}</td>
          <td>${RefundFlow.formatCurrency(item.valor)}</td>
          <td>
            <select class="table-status-select ${RefundFlow.statusClass(item.status)}" data-change-status="${item.id}">
              <option value="Pendente" ${item.status === "Pendente" ? "selected" : ""}>Pendente</option>
              <option value="Aprovado" ${item.status === "Aprovado" ? "selected" : ""}>Aprovado</option>
              <option value="Pago" ${item.status === "Pago" ? "selected" : ""}>Pago</option>
            </select>
          </td>
          <td>
            <div class="table-actions">
              <button class="btn-secondary btn-small" type="button" data-details="${item.id}">Detalhes</button>
              <button class="btn-danger btn-small" type="button" data-delete="${item.id}">Excluir</button>
            </div>
          </td>
        </tr>
      `
    );
  });

  paginationInfo.textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  btnPaginaAnterior.disabled = paginaAtual === 1;
  btnProximaPagina.disabled = paginaAtual === totalPaginas;
}

function aplicarFiltros() {
  renderTabela(getFilteredData());
}

[filtroNome, filtroStatus, filtroCategoria, filtroData].forEach((element) => {
  element.addEventListener(element.tagName === "INPUT" && element.type === "text" ? "input" : "change", () => {
    paginaAtual = 1;
    aplicarFiltros();
  });
});

btnLimparFiltros.addEventListener("click", () => {
  filtroNome.value = "";
  filtroStatus.value = "";
  filtroCategoria.value = "";
  filtroData.value = "";
  paginaAtual = 1;
  aplicarFiltros();
});

btnExportarCsv.addEventListener("click", () => {
  const rows = getFilteredData();
  if (!rows.length) {
    alert("Não há dados para exportar com os filtros atuais.");
    return;
  }
  RefundFlow.exportCsv("refundflow-reembolsos.csv", rows);
});

btnPaginaAnterior.addEventListener("click", () => {
  if (paginaAtual > 1) {
    paginaAtual -= 1;
    aplicarFiltros();
  }
});

btnProximaPagina.addEventListener("click", () => {
  const totalPaginas = Math.ceil(getFilteredData().length / itensPorPagina);
  if (paginaAtual < totalPaginas) {
    paginaAtual += 1;
    aplicarFiltros();
  }
});

corpoTabela.addEventListener("click", (event) => {
  const detailButton = event.target.closest("[data-details]");
  const deleteButton = event.target.closest("[data-delete]");

  if (detailButton) {
    openDetails(detailButton.dataset.details);
  }

  if (deleteButton) {
    deleteReembolso(deleteButton.dataset.delete);
  }
});

corpoTabela.addEventListener("change", (event) => {
  const select = event.target.closest("[data-change-status]");
  if (!select) return;
  updateStatus(select.dataset.changeStatus, select.value);
});

fecharModalBtn.addEventListener("click", closeDetails);
modalOverlay.addEventListener("click", (event) => {
  if (event.target === modalOverlay) closeDetails();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeDetails();
});

aplicarFiltros();
