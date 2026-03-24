const RefundFlow = (() => {
  const STORAGE_KEY = "reembolsos";
  const THEME_KEY = "refundflow-theme";

  function getReembolsos() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveReembolsos(lista) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  }

  function createId() {
    return `rmb-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  }

  function formatCurrency(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatDate(dateIso) {
    if (!dateIso || !dateIso.includes("-")) return "—";
    const [ano, mes, dia] = dateIso.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  function formatMonth(dateIso) {
    if (!dateIso) return "Sem data";
    const dt = new Date(`${dateIso}T12:00:00`);
    return dt.toLocaleDateString("pt-BR", { month: "short", year: "numeric" });
  }

  function statusClass(status) {
    if (status === "Pendente") return "status-pendente";
    if (status === "Aprovado") return "status-aprovado";
    if (status === "Pago") return "status-pago";
    return "";
  }

  function normalizeText(text) {
    return (text || "")
      .toString()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || "light";
    applyTheme(savedTheme);

    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        const current = document.body.dataset.theme === "dark" ? "dark" : "light";
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
      });
    });
  }

  function applyTheme(theme) {
    document.body.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);

    document.querySelectorAll("[data-theme-label]").forEach((label) => {
      label.textContent = theme === "dark" ? "Modo claro" : "Modo escuro";
    });
  }

  function exportCsv(filename, rows) {
    const header = ["Colaborador", "Categoria", "Data", "Valor", "Status", "Descrição"];
    const lines = rows.map((item) => [
      item.colaborador,
      item.categoria,
      formatDate(item.data),
      Number(item.valor || 0).toFixed(2).replace(".", ","),
      item.status,
      item.descricao || "",
    ]);

    const csv = [header, ...lines]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        resolve(null);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Falha ao ler o arquivo."));
      reader.readAsDataURL(file);
    });
  }

  return {
    getReembolsos,
    saveReembolsos,
    createId,
    formatCurrency,
    formatDate,
    formatMonth,
    statusClass,
    normalizeText,
    initTheme,
    applyTheme,
    exportCsv,
    readFileAsDataUrl,
  };
})();
