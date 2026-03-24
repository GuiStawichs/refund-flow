RefundFlow.initTheme();

const totalSolicitadoEl = document.getElementById("total-solicitado");
const totalPendentesEl = document.getElementById("total-pendentes");
const categoriaLiderEl = document.getElementById("categoria-lider");
const categoriaLiderDetailEl = document.getElementById("categoria-lider-detail");
const maiorReembolsoEl = document.getElementById("maior-reembolso");
const maiorReembolsoDetailEl = document.getElementById("maior-reembolso-detail");
const corpoTabela = document.getElementById("corpo-tabela-reembolsos");
const selectColaborador = document.getElementById("dashboard-colaborador");
const heroTotalRegistros = document.getElementById("hero-total-registros");
const heroColaboradores = document.getElementById("hero-colaboradores");
const insightText = document.getElementById("insight-text");
const miniUltimoRegistro = document.getElementById("mini-ultimo-registro");
const miniStatusDominante = document.getElementById("mini-status-dominante");
const tituloTabelaRecentes = document.getElementById("titulo-tabela-recentes");
const badgeTabelaRecentes = document.getElementById("badge-tabela-recentes");
const detailTotalSolicitado = document.getElementById("detail-total-solicitado");

const chartCategorias = document.getElementById("chart-categorias");
const chartStatus = document.getElementById("chart-status");
const chartMeses = document.getElementById("chart-meses");
const chartColaboradores = document.getElementById("chart-colaboradores");

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const reembolsos = RefundFlow.getReembolsos();

function populateCollaborators() {
  const colaboradores = [...new Set(reembolsos.map((item) => item.colaborador))].sort((a, b) => a.localeCompare(b));
  selectColaborador.innerHTML = '<option value="">Todos os colaboradores</option>';
  colaboradores.forEach((nome) => {
    const option = document.createElement("option");
    option.value = nome;
    option.textContent = nome;
    selectColaborador.appendChild(option);
  });
}

function getFilteredData() {
  const colaborador = selectColaborador.value;
  return colaborador ? reembolsos.filter((item) => item.colaborador === colaborador) : reembolsos;
}

function aggregateByField(lista, campo, sumValues = true) {
  return lista.reduce((acc, item) => {
    const key = item[campo] || "Não informado";
    acc[key] = (acc[key] || 0) + (sumValues ? Number(item.valor || 0) : 1);
    return acc;
  }, {});
}

function renderCards(lista) {
  const total = lista.reduce((sum, item) => sum + Number(item.valor || 0), 0);
  const pendentes = lista.filter((item) => item.status === "Pendente").length;
  const categorias = aggregateByField(lista, "categoria", true);
  const maiorCategoria = Object.entries(categorias).sort((a, b) => b[1] - a[1])[0];
  const maiorReembolso = lista.slice().sort((a, b) => Number(b.valor) - Number(a.valor))[0];

  totalSolicitadoEl.textContent = RefundFlow.formatCurrency(total);
  totalPendentesEl.textContent = pendentes;
  detailTotalSolicitado.textContent = selectColaborador.value ? `Visão individual de ${selectColaborador.value}` : "Todas as solicitações";

  categoriaLiderEl.textContent = maiorCategoria ? maiorCategoria[0] : "—";
  categoriaLiderDetailEl.textContent = maiorCategoria ? RefundFlow.formatCurrency(maiorCategoria[1]) : "Sem dados";

  maiorReembolsoEl.textContent = maiorReembolso ? RefundFlow.formatCurrency(maiorReembolso.valor) : "R$ 0,00";
  maiorReembolsoDetailEl.textContent = maiorReembolso ? `${maiorReembolso.colaborador} • ${maiorReembolso.categoria}` : "Sem dados";

  heroTotalRegistros.textContent = lista.length;
  heroColaboradores.textContent = new Set(lista.map((item) => item.colaborador)).size;
}

function renderTable(lista) {
  corpoTabela.innerHTML = "";

  if (!lista.length) {
    corpoTabela.innerHTML = '<tr><td colspan="5"><div class="empty-inline">Nenhum reembolso encontrado para esta seleção.</div></td></tr>';
    return;
  }

  const rows = lista.slice().sort((a, b) => new Date(b.createdAt || b.data) - new Date(a.createdAt || a.data)).slice(0, 4);

  rows.forEach((item) => {
    corpoTabela.insertAdjacentHTML(
      "beforeend",
      `
        <tr>
          <td>${item.colaborador}</td>
          <td>${item.categoria}</td>
          <td>${RefundFlow.formatDate(item.data)}</td>
          <td>${RefundFlow.formatCurrency(item.valor)}</td>
          <td><span class="status ${RefundFlow.statusClass(item.status)}">${item.status}</span></td>
        </tr>
      `
    );
  });
}

function renderChartList(container, dataMap, formatter = RefundFlow.formatCurrency) {
  container.innerHTML = "";
  const entries = Object.entries(dataMap).sort((a, b) => b[1] - a[1]);

  if (!entries.length) {
    container.innerHTML = '<div class="empty-state compact">Sem dados suficientes para exibir o gráfico.</div>';
    return;
  }

  const max = Math.max(...entries.map(([, value]) => value));

  entries.forEach(([label, value], index) => {
    const percent = max === 0 ? 0 : (value / max) * 100;
    container.insertAdjacentHTML(
      "beforeend",
      `
      <div class="chart-row">
        <div class="chart-row-head">
          <span>${label}</span>
          <strong>${formatter(value)}</strong>
        </div>
        <div class="chart-bar-track">
          <div class="chart-bar-fill" style="width:${percent}%; background:${COLORS[index % COLORS.length]};"></div>
        </div>
      </div>
    `
    );
  });
}

function renderStatusChart(lista) {
  chartStatus.innerHTML = "";
  const data = aggregateByField(lista, "status", false);
  const entries = ["Pendente", "Aprovado", "Pago"].map((status) => [status, data[status] || 0]);
  const total = entries.reduce((sum, [, value]) => sum + value, 0) || 1;

  entries.forEach(([status, value]) => {
    const percent = Math.round((value / total) * 100);
    chartStatus.insertAdjacentHTML(
      "beforeend",
      `
      <div class="status-card ${RefundFlow.statusClass(status)}">
        <span class="status-card-label">${status}</span>
        <strong>${value}</strong>
        <span class="status-card-meta">${percent}% do total</span>
      </div>
    `
    );
  });
}

function renderMonthChart(lista) {
  chartMeses.innerHTML = "";
  const meses = lista.reduce((acc, item) => {
    const key = item.data ? item.data.slice(0, 7) : "sem-data";
    acc[key] = (acc[key] || 0) + Number(item.valor || 0);
    return acc;
  }, {});

  const entries = Object.entries(meses)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, value]) => [key === "sem-data" ? "Sem data" : RefundFlow.formatMonth(`${key}-01`), value]);
  if (!entries.length) {
    chartMeses.innerHTML = '<div class="empty-state compact">Sem movimentação mensal para exibir.</div>';
    return;
  }

  const max = Math.max(...entries.map(([, value]) => value));

  entries.forEach(([mes, value]) => {
    const percent = max === 0 ? 0 : (value / max) * 100;
    chartMeses.insertAdjacentHTML(
      "beforeend",
      `
      <div class="month-bar-card">
        <div class="month-bar-visual">
          <div class="month-bar-fill" style="height:${Math.max(percent, 8)}%"></div>
        </div>
        <strong>${RefundFlow.formatCurrency(value)}</strong>
        <span>${mes}</span>
      </div>
    `
    );
  });
}

function renderInsights(lista) {
  if (!lista.length) {
    insightText.textContent = "Cadastre reembolsos para começar a analisar os gastos.";
    miniUltimoRegistro.textContent = "—";
    miniStatusDominante.textContent = "—";
    tituloTabelaRecentes.textContent = "Últimas solicitações";
    badgeTabelaRecentes.textContent = "Sem dados";
    return;
  }

  const categoriaMap = aggregateByField(lista, "categoria", true);
  const categoriaTop = Object.entries(categoriaMap).sort((a, b) => b[1] - a[1])[0];
  const ultimo = lista.slice().sort((a, b) => new Date(b.createdAt || b.data) - new Date(a.createdAt || a.data))[0];
  const statusMap = aggregateByField(lista, "status", false);
  const statusTop = Object.entries(statusMap).sort((a, b) => b[1] - a[1])[0];

  insightText.textContent = categoriaTop
    ? `${categoriaTop[0]} é a categoria com maior impacto financeiro nesta visão, somando ${RefundFlow.formatCurrency(categoriaTop[1])}.`
    : "Sem dados suficientes para gerar um insight.";

  miniUltimoRegistro.textContent = `${ultimo.colaborador} • ${RefundFlow.formatDate(ultimo.data)}`;
  miniStatusDominante.textContent = statusTop ? statusTop[0] : "—";
  tituloTabelaRecentes.textContent = selectColaborador.value ? `Reembolsos recentes de ${selectColaborador.value}` : "Últimas solicitações";
  badgeTabelaRecentes.textContent = selectColaborador.value ? "Tabela individual" : "4 mais recentes";
}

function renderAll() {
  const lista = getFilteredData();
  renderCards(lista);
  renderTable(lista);
  renderInsights(lista);
  renderChartList(chartCategorias, aggregateByField(lista, "categoria", true));
  renderStatusChart(lista);
  renderMonthChart(lista);
  renderChartList(chartColaboradores, aggregateByField(lista, "colaborador", true));
}

populateCollaborators();
selectColaborador.addEventListener("change", renderAll);
renderAll();
