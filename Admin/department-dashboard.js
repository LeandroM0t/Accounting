(() => {
  const departmentByFolder = {
    Contabilidade: { name: "Contabilidade" },
    Logistica: { name: "Logística" },
    RH: { name: "RH" },
  };
  const sectionLabelsByFolder = {
    Contabilidade: { dashboard: "Dashboard", operations: "Lançamentos", reports: "Relatórios", team: "Equipa" },
    Logistica: { dashboard: "Dashboard", operations: "Operações", reports: "Relatórios", team: "Equipa" },
    RH: { dashboard: "Dashboard", operations: "Colaboradores", reports: "Relatórios", team: "Processos" },
  };
  const pathParts = window.location.pathname.split("/");
  const page = pathParts.pop().replace(/\.html$/i, "").toLocaleLowerCase();
  const folder = pathParts.pop();
  const department = departmentByFolder[folder];
  if (!department) return;
  const sectionLabels = sectionLabelsByFolder[folder];
  const breadcrumb = document.querySelector(".department-breadcrumb");
  if (!breadcrumb) return;
  const departmentLabel = document.createElement("span");
  departmentLabel.textContent = department.name;
  const separator = document.createElement("span");
  separator.className = "crumb-separator";
  separator.setAttribute("aria-hidden", "true");
  separator.textContent = "›";
  const sectionLabel = document.createElement("strong");
  sectionLabel.textContent = sectionLabels[page] || sectionLabels.dashboard;
  breadcrumb.replaceChildren(departmentLabel, separator, sectionLabel);

  const topbar = document.querySelector(".department-topbar");
  const content = document.querySelector(".department-content");
  if (!topbar || !content) return;

  const search = document.createElement("label");
  search.className = "global-search";
  search.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
    <input id="departmentSearch" type="search" placeholder="Faça aqui a sua pesquisa"
      aria-label="Pesquisar nesta página" aria-describedby="departmentSearchStatus" />
  `;
  const searchStatus = document.createElement("span");
  searchStatus.id = "departmentSearchStatus";
  searchStatus.className = "visually-hidden";
  searchStatus.setAttribute("role", "status");
  searchStatus.setAttribute("aria-live", "polite");
  const controls = topbar.querySelector(".finora-controls");
  topbar.insertBefore(search, controls || null);
  topbar.append(searchStatus);

  const searchInput = search.querySelector("input");
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLocaleLowerCase();
    let hasMatch = false;
    const cards = [...content.querySelectorAll(".department-card, .department-concept-item")];
    const sections = [...content.querySelectorAll(".department-section")];

    cards.forEach((card) => {
      const matches = !query || card.textContent.toLocaleLowerCase().includes(query);
      card.hidden = !matches;
      hasMatch ||= matches;
    });

    sections.forEach((section) => {
      const headingMatches = [...section.children]
        .filter((child) => child.matches("h2, p"))
        .some((child) => child.textContent.toLocaleLowerCase().includes(query));
      const hasVisibleCard = [...section.querySelectorAll(".department-concept-item")]
        .some((card) => !card.hidden);
      const visible = !query || headingMatches || hasVisibleCard;
      section.hidden = !visible;
      hasMatch ||= visible;
    });

    searchStatus.textContent = query && !hasMatch ? "Nenhum resultado encontrado." : "";
  });
  document.addEventListener("finora:languagechange", () => {
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));
  });

})();
