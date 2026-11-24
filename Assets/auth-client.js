(() => {
  const apiOrigin = window.FINORA_API_ORIGIN
    || `${window.location.protocol}//${window.location.hostname}:3001`;
  const apiBase = `${apiOrigin}/api/v1`;

  async function request(path, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const headers = new Headers(options.headers || {});
    if (options.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
      headers.set("X-Finora-Request", "1");
    }
    const response = await fetch(`${apiBase}${path}`, {
      ...options,
      method,
      headers,
      credentials: "include",
    });
    if (response.status === 204) return null;
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const error = new Error(
        payload?.error?.message
          || payload?.detail
          || `The server returned HTTP ${response.status}.`,
      );
      error.status = response.status;
      error.code = payload?.error?.code;
      throw error;
    }
    return payload;
  }

  window.finoraApi = { baseUrl: apiBase, request };
})();
