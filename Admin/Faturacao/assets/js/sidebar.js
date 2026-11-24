(() => {
const sidebar = document.getElementById("sidebar");
const dashboardShell = document.querySelector(".dashboard-shell");

if (sidebar && dashboardShell) {
    sidebar.innerHTML = `
        <div class="sidebar-header">
          <a class="brand" href="../../Index.html" aria-label="Finora - início">
            <img class="brand-symbol" src="../../Login/assets/finora-logo.png" alt="" />
            <img class="brand-wordmark" src="../../Login/assets/finora-wordmark.png" alt="Finora" />
          </a>
          <button class="sidebar-toggle" id="sidebarToggle" type="button" aria-label="Recolher painel" aria-controls="sidebar" aria-expanded="true" title="Recolher painel">
            <img src="assets/interface.png" alt="" />
          </button>
        </div>

        <div class="company-menu">
          <button class="company-switcher" id="companySwitcher" type="button" aria-label="Empresa atual: St. Andrews" aria-haspopup="menu" aria-expanded="false" aria-controls="companyMenu">
            <span class="company-monogram">STA</span>
            <span class="company-info"><strong>St. Andrews</strong><small>Empresa de Faturação</small></span>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
          </button>
          <div class="company-dropdown" id="companyMenu" role="menu" hidden>
            <p class="company-dropdown-label">Empresa seleccionada</p>
            <button class="company-option is-selected" type="button" role="menuitemradio" aria-checked="true">
              <span class="company-monogram">STA</span>
              <span class="company-info"><strong>St. Andrews</strong><small>Empresa de Faturação</small></span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
            </button>
            <div class="company-dropdown-divider"></div>
            <a class="company-manage" href="empresas.html" role="menuitem">Gerir empresas</a>
          </div>
        </div>

        <nav class="side-nav" aria-label="Navegação principal">
          <a class="nav-link" data-page="dashboard" href="dashboard.html">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></svg>
            Dashboard
          </a>
          <a class="nav-link" data-page="facturas" href="facturas.html">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 12h7M9 16h7" /></svg>
            Facturas <small>24</small>
          </a>
          <div class="nav-group" id="clientsGroup">
            <div class="nav-group-heading">
              <a class="nav-link" data-page="clientes" href="clientes.html">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1zM16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20h-3" /></svg>
                Clientes <small class="nav-caption">Em breve</small>
              </a>
              <button class="nav-group-toggle" id="clientsMenuToggle" type="button" aria-label="Abrir submenu de clientes" aria-expanded="false" aria-controls="clientsSubmenu">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
              </button>
            </div>
            <div class="settings-submenu" id="clientsSubmenu" role="group" aria-label="Empresas e utilizadores" hidden>
              <a class="settings-submenu-link" data-page="empresas" href="empresas.html">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h1m4 0h1m-6 4h1m4 0h1m-4 7v-4h2v4" /></svg>
                <span>Empresas</span>
              </a>
              <a class="settings-submenu-link" data-page="utilizadores-clientes" href="utilizadores-clientes.html">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1zM16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20h-3" /></svg>
                <span>Utilizadores</span>
              </a>
            </div>
          </div>
          <a class="nav-link" data-page="produtos" href="produtos.html">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 7 8-4 8 4-8 4zM4 7v10l8 4 8-4V7M12 11v10" /></svg>
            Produtos <small class="nav-caption">Em breve</small>
          </a>
          <a class="nav-link" data-page="logistica" href="logistica.html">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h12v11H3zM15 10h4l3 3v4h-7z" /><circle cx="7.5" cy="19" r="1.5" /><circle cx="18.5" cy="19" r="1.5" /></svg>
            Logística <small class="nav-caption">Em breve</small>
          </a>
          <a class="nav-link" data-page="agt" href="agt.html">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 12h7M9 16h7" /></svg>
            AGT <small class="nav-caption">Em breve</small>
          </a>
          <a class="nav-link" data-page="subscricoes" href="subscricoes.html">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3" /><path d="M17 8a6 6 0 0 1 2 4M7 16a6 6 0 0 1-2-4" /></svg>
            Subscrições <small class="nav-caption">Em breve</small>
          </a>
          <a class="nav-link" data-page="pagamentos" href="pagamentos.html">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></svg>
            Pagamentos <small class="nav-caption">Em breve</small>
          </a>
          <a class="nav-link" data-page="relatorios" href="relatorios.html">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h17M8 15l4-4 3 2 5-7" /></svg>
            Relatórios <small class="nav-caption">Em breve</small>
          </a>
        </nav>

        <div class="sidebar-bottom">
          <div class="settings-menu">
            <button class="nav-link settings-menu-toggle" id="settingsMenuToggle" type="button" aria-label="Opções" aria-expanded="false" aria-controls="settingsSubmenu">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.7-1.4-2.4L7.1 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" /></svg>
              Opções
              <svg class="submenu-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
            </button>
            <div class="settings-submenu" id="settingsSubmenu" role="group" aria-label="Opções" hidden>
              <a class="settings-submenu-link" data-page="workflow" href="workflow.html">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7" height="6" rx="1" /><rect x="14" y="14" width="7" height="6" rx="1" /><path d="M10 7h3a2 2 0 0 1 2 2v5M14 17h-3a2 2 0 0 1-2-2v-5" /></svg>
                <span>Workflow</span>
              </a>
              <a class="settings-submenu-link" data-page="utilizadores" href="utilizadores.html">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1zM16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20h-3" /></svg>
                <span>Utilizadores e permissões</span>
              </a>
            </div>
          </div>
          <a class="nav-link" href="mailto:billing@finora.ao">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.2 1.8c-1.1 1-1.8 1.2-1.8 2.7M12 17h.01" /></svg>
            Ajuda e suporte
          </a>
          <div class="user-profile">
            <span class="avatar">CP</span>
            <span><strong>Carlos Pacavira</strong><small>Administrador</small></span>
            <button type="button" id="signOutButton" aria-label="Terminar sessão" title="Terminar sessão">↪</button>
          </div>
        </div>`;

    const pageName = window.location.pathname.split("/").pop().replace(/\.html$/i, "");
    const activeLink = sidebar.querySelector(`[data-page="${pageName}"]`);
    if (activeLink) {
        activeLink.classList.add("is-active");
        activeLink.setAttribute("aria-current", "page");
    }

    const settingsSubmenu = document.getElementById("settingsSubmenu");
    const settingsMenuToggle = document.getElementById("settingsMenuToggle");
    if (pageName === "workflow" || pageName === "workflow-builder" || pageName === "utilizadores") {
        settingsSubmenu.hidden = false;
        settingsMenuToggle.setAttribute("aria-expanded", "true");
    }

    const clientsSubmenu = document.getElementById("clientsSubmenu");
    const clientsMenuToggle = document.getElementById("clientsMenuToggle");
    if (pageName === "empresas" || pageName === "clientes" || pageName === "utilizadores-clientes") {
        clientsSubmenu.hidden = false;
        clientsMenuToggle.setAttribute("aria-expanded", "true");
    }

    const companySwitcher = document.getElementById("companySwitcher");
    const companyMenu = document.getElementById("companyMenu");

    function closeCompanyMenu() {
        companyMenu.hidden = true;
        companySwitcher.setAttribute("aria-expanded", "false");
    }

    function closeSubmenu(toggle, submenu) {
        submenu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
    }

    document.getElementById("sidebarToggle").addEventListener("click", function (event) {
        const isCollapsed = dashboardShell.classList.toggle("is-sidebar-collapsed");
        const label = isCollapsed ? "Expandir painel" : "Recolher painel";
        event.currentTarget.setAttribute("aria-expanded", String(!isCollapsed));
        event.currentTarget.setAttribute("aria-label", label);
        event.currentTarget.title = label;
        if (isCollapsed) closeCompanyMenu();
    });

    companySwitcher.addEventListener("click", function () {
        const isOpening = companyMenu.hidden;
        companyMenu.hidden = !isOpening;
        companySwitcher.setAttribute("aria-expanded", String(isOpening));
    });

    settingsMenuToggle.addEventListener("click", function () {
        const isOpening = settingsSubmenu.hidden;
        settingsSubmenu.hidden = !isOpening;
        settingsMenuToggle.setAttribute("aria-expanded", String(isOpening));
        if (isOpening) {
            closeCompanyMenu();
            closeSubmenu(clientsMenuToggle, clientsSubmenu);
        }
    });

    clientsMenuToggle.addEventListener("click", function () {
        const isOpening = clientsSubmenu.hidden;
        clientsSubmenu.hidden = !isOpening;
        clientsMenuToggle.setAttribute("aria-expanded", String(isOpening));
        if (isOpening) {
            closeCompanyMenu();
            closeSubmenu(settingsMenuToggle, settingsSubmenu);
        }
    });

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".company-menu")) closeCompanyMenu();
        if (!event.target.closest(".settings-menu")) {
            closeSubmenu(settingsMenuToggle, settingsSubmenu);
        }
        if (!event.target.closest(".nav-group")) {
            closeSubmenu(clientsMenuToggle, clientsSubmenu);
        }
        if (window.innerWidth <= 820 && event.target.closest(".side-nav a")) {
            sidebar.classList.remove("is-open");
            document.getElementById("mobileMenu").setAttribute("aria-expanded", "false");
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;
        if (!companyMenu.hidden) {
            closeCompanyMenu();
            companySwitcher.focus();
        }
        if (!settingsSubmenu.hidden) {
            closeSubmenu(settingsMenuToggle, settingsSubmenu);
            settingsMenuToggle.focus();
        }
        if (!clientsSubmenu.hidden) {
            closeSubmenu(clientsMenuToggle, clientsSubmenu);
            clientsMenuToggle.focus();
        }
    });

    document.getElementById("mobileMenu").addEventListener("click", function (event) {
        const isOpen = sidebar.classList.toggle("is-open");
        event.currentTarget.setAttribute("aria-expanded", String(isOpen));
    });

    document.getElementById("signOutButton").addEventListener("click", function () {
        window.finoraAuth.logout().catch((error) => {
            window.alert(window.finoraTranslate?.(error.message) || error.message);
        });
    });

    window.finoraAuth?.ready.then(function (user) {
        if (!user) return;
        const name = sidebar.querySelector(".user-profile strong");
        const role = sidebar.querySelector(".user-profile small");
        const avatar = sidebar.querySelector(".user-profile .avatar");
        name.textContent = user.fullName;
        role.textContent = user.profileName || "Utilizador";
        avatar.textContent = user.fullName.trim().split(/\s+/).slice(0, 2)
            .map((part) => part[0] || "").join("").toLocaleUpperCase();
        window.finoraAuth.applyPermissions(sidebar);
        document.querySelectorAll(".nav-group, .settings-menu").forEach((group) => {
            const links = [...group.querySelectorAll("[data-page]")];
            if (links.length && links.every((link) => link.hidden)) group.hidden = true;
        });
    });
}
})();
