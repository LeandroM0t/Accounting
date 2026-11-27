(() => {
  const pageRoutes = {
    dashboard: ["dashboard.view", "dashboard.html"],
    "contabilidade-dashboard": ["dashboard.view", "dashboard.html"],
    "contabilidade-operations": ["dashboard.view", "dashboard.html"],
    "contabilidade-reports": ["dashboard.view", "dashboard.html"],
    "contabilidade-team": ["dashboard.view", "dashboard.html"],
    "logistica-dashboard": ["dashboard.view", "dashboard.html"],
    "logistica-operations": ["dashboard.view", "dashboard.html"],
    "logistica-reports": ["dashboard.view", "dashboard.html"],
    "logistica-team": ["dashboard.view", "dashboard.html"],
    "rh-dashboard": ["dashboard.view", "dashboard.html"],
    "rh-operations": ["dashboard.view", "dashboard.html"],
    "rh-reports": ["dashboard.view", "dashboard.html"],
    "rh-team": ["dashboard.view", "dashboard.html"],
    facturas: ["invoices.view", "facturas.html"],
    clientes: ["clients.view", "clientes.html"],
    empresas: ["companies.view", "empresas.html"],
    produtos: ["products.view", "produtos.html"],
    pagamentos: ["payments.view", "pagamentos.html"],
    subscricoes: ["subscriptions.view", "subscricoes.html"],
    logistica: ["logistics.view", "logistica.html"],
    agt: ["agt.view", "agt.html"],
    relatorios: ["reports.view", "relatorios.html"],
    workflow: ["workflows.view", "workflow.html"],
    "workflow-builder": ["workflows.view", "workflow-builder.html"],
    utilizadores: ["users.view", "../utilizadores.html"],
    "utilizadores-clientes": ["client_users.view", "utilizadores-clientes.html"],
    opcoes: ["settings.view", "opcoes.html"],
  };
  const permissionOrder = [
    "dashboard", "facturas", "clientes", "produtos", "pagamentos", "subscricoes",
    "logistica", "agt", "relatorios", "workflow", "utilizadores", "utilizadores-clientes",
    "empresas",
  ];
  let navigationObserver;

  function hasPermission(user, permission) {
    return user.permissions.includes(permission)
      || (permission.endsWith(".view")
        && user.permissions.includes(`${permission.slice(0, -5)}.manage`));
  }

  function loginUrl(includeNext = true) {
    const url = new URL("../../Login/login.html", window.location.href);
    if (includeNext) {
      url.searchParams.set("next", `${window.location.pathname}${window.location.search}`);
    }
    return url.href;
  }

  function redirectToFirstAllowedPage(user) {
    const target = permissionOrder
      .map((page) => pageRoutes[page])
      .find(([permission]) => hasPermission(user, permission));
    if (target) {
      const currentFolder = window.location.pathname.split("/").filter(Boolean).slice(-2, -1)[0];
      const targetPath = currentFolder?.toLocaleLowerCase() === "admin"
        ? `Faturacao/${target[1]}`
        : target[1];
      window.location.replace(new URL(targetPath, window.location.href).href);
      return;
    }
    window.location.replace(loginUrl());
  }

  function updateNavigation(user) {
    document.querySelectorAll("[data-page]").forEach((link) => {
      const route = pageRoutes[link.dataset.page];
      if (route) link.hidden = !hasPermission(user, route[0]);
    });
    document.querySelectorAll(".nav-group").forEach((group) => {
      const links = [...group.querySelectorAll("[data-page]")];
      if (links.length && links.every((link) => link.hidden)) group.hidden = true;
    });
    document.querySelectorAll(".settings-menu").forEach((group) => {
      const links = [...group.querySelectorAll("[data-page]")];
      if (links.length && links.every((link) => link.hidden)) group.hidden = true;
    });
    applyPermissionVisibility(document);
    navigationObserver?.disconnect();
    navigationObserver = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) applyPermissionVisibility(node);
      }));
    });
    navigationObserver.observe(document.body, { childList: true, subtree: true });
  }

  function applyPermissionVisibility(root) {
    const guarded = [];
    if (root.matches?.("[data-requires-permission]")) guarded.push(root);
    guarded.push(...(root.querySelectorAll?.("[data-requires-permission]") || []));
    guarded.forEach((element) => {
      const required = element.dataset.requiresPermission;
      const granted = window.finoraAuth.user.permissions.includes(required)
        || (required.endsWith(".view")
          && window.finoraAuth.user.permissions.includes(`${required.slice(0, -5)}.manage`));
      element.hidden = !granted;
    });
  }

  function applyRouteVisibility(root) {
    root.querySelectorAll?.("[data-page]").forEach((link) => {
      const route = pageRoutes[link.dataset.page];
      if (route) link.hidden = !hasPermission(window.finoraAuth.user, route[0]);
    });
    applyPermissionVisibility(root);
  }

  function updateIdentity(user) {
    document.querySelectorAll(".user-profile strong, .topbar .user-name").forEach((node) => {
      node.textContent = user.fullName;
    });
    document.querySelectorAll(".user-profile small").forEach((node) => {
      node.textContent = user.profileName || (user.clientId ? "Cliente" : "Utilizador");
    });
    const initials = user.fullName.trim().split(/\s+/).slice(0, 2)
      .map((part) => part[0] || "").join("").toLocaleUpperCase();
    document.querySelectorAll(".user-profile .avatar, .top-avatar").forEach((node) => {
      node.textContent = initials;
      node.setAttribute("aria-label", `Perfil de ${user.fullName}`);
    });
  }

  async function loadSession() {
    try {
      const payload = await window.finoraApi.request("/auth/me");
      const user = payload.user;
      window.finoraAuth.user = user;
      const pathParts = window.location.pathname.split("/");
      const fileName = pathParts.pop().replace(/\.html$/i, "");
      const directoryName = pathParts.pop().toLocaleLowerCase();
      const sectionPageName = `${directoryName}-${fileName}`;
      const departmentDashboardName = `${directoryName}-dashboard`;
      const pageName = fileName === "dashboard" && pageRoutes[departmentDashboardName]
        ? departmentDashboardName
        : pageRoutes[sectionPageName] ? sectionPageName : fileName;
      if (user.clientId !== null && user.clientId !== undefined && pageName !== "client-portal") {
        window.location.replace(new URL("../Faturacao/client-portal.html", window.location.href).href);
        return null;
      }
      if (pageName === "client-portal") {
        if (user.clientId == null || !hasPermission(user, "portal.view")) {
          redirectToFirstAllowedPage(user);
          return null;
        }
      } else {
        const route = pageRoutes[pageName];
        if (!route || !hasPermission(user, route[0])) {
          redirectToFirstAllowedPage(user);
          return null;
        }
      }
      updateNavigation(user);
      updateIdentity(user);
      document.documentElement.classList.remove("auth-pending");
      return user;
    } catch (error) {
      if (error.status === 401) {
        window.location.replace(loginUrl());
        return null;
      }
      document.documentElement.classList.remove("auth-pending");
      const message = document.createElement("main");
      message.className = "auth-error";
      message.setAttribute("role", "alert");
      const title = document.createElement("h1");
      title.textContent = "Não foi possível verificar o acesso";
      const detail = document.createElement("p");
      detail.textContent = window.finoraTranslate?.(error.message) || error.message;
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Tentar novamente";
      retry.addEventListener("click", () => window.location.reload());
      message.append(title, detail, retry);
      document.body.replaceChildren(message);
      return null;
    }
  }

  const ready = loadSession();
  window.finoraAuth = {
    ready,
    user: null,
    applyPermissions: applyRouteVisibility,
    logout: async () => {
      await window.finoraApi.request("/auth/logout", { method: "POST" });
      window.location.replace(loginUrl(false));
    },
  };

  window.addEventListener("pagehide", (event) => {
    if (event.persisted) document.documentElement.classList.add("auth-pending");
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    document.documentElement.classList.add("auth-pending");
    window.finoraAuth.ready = loadSession();
  });
})();
