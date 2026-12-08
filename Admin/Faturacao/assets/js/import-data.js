const importForm = document.getElementById("importForm");
const importType = document.getElementById("importType");
const excelFile = document.getElementById("excelFile");
const importColumns = document.getElementById("importColumns");
const importStatus = document.getElementById("importStatus");
const syncImportsButton = document.getElementById("syncImports");
const pendingImportsList = document.getElementById("pendingImports");
const pendingCount = document.getElementById("pendingCount");
const importLiveStatus = document.getElementById("importLiveStatus");
const liveDataPanel = document.getElementById("liveDataPanel");
const liveDataDescription = document.getElementById("liveDataDescription");
const liveDataHead = document.getElementById("liveDataHead");
const liveDataRows = document.getElementById("liveDataRows");
const importDefinitions = {
  clients: {
    label: "Clientes",
    headers: "name (obrigatório), email, phone, taxNumber",
    template: "name,email,phone,taxNumber\nCliente Exemplo,cliente@example.com,+244900000000,5000000000",
  },
  products: {
    label: "Produtos",
    headers: "name (obrigatório), description, unitPrice (obrigatório), currency, isActive",
    template: "name,description,unitPrice,currency,isActive\nServiço Exemplo,Descrição,2500.00,AOA,true",
  },
  invoices: {
    label: "Facturas",
    headers: "invoiceNumber, clientEmail, issueDate, dueDate, status, currency, taxRate, discount, description, quantity, unitPrice, productName (opcional); uma linha por artigo",
    template: "invoiceNumber,clientEmail,issueDate,dueDate,status,currency,taxRate,discount,description,quantity,unitPrice,productName\nINV-2026-001,cliente@example.com,2026-12-01,2026-12-31,Pendente,AOA,0,0,Serviço,1,2500.00,Serviço Exemplo",
  },
};
const entityOrder = { clients: 0, products: 1, invoices: 2 };
let liveFingerprints = new Map();
let livePollTimer;

function showImportStatus(message, kind = "") {
  importStatus.textContent = message;
  importStatus.classList.toggle("is-error", kind === "error");
  importStatus.classList.toggle("is-success", kind === "success");
}

function renderPendingImports(imports) {
  pendingCount.textContent = String(imports.length);
  pendingImportsList.replaceChildren();
  syncImportsButton.hidden = window.finoraAuth.isOffline || imports.length === 0;
  imports.forEach((batch) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `${importDefinitions[batch.type].label} · ${batch.rows.length} registo(s)`;
    const date = document.createElement("time");
    date.dateTime = batch.createdAt;
    date.textContent = new Intl.DateTimeFormat(
      document.documentElement.lang || "pt-AO",
      { dateStyle: "short", timeStyle: "short" },
    ).format(new Date(batch.createdAt));
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "button button-secondary";
    removeButton.textContent = "Remover";
    removeButton.setAttribute("aria-label", `Remover importação local de ${importDefinitions[batch.type].label}`);
    removeButton.addEventListener("click", async () => {
      if (!window.confirm("Remover esta importação local pendente?")) return;
      try {
        await window.finoraLocalData.removePendingImport(batch.id);
        await refreshPendingImports();
      } catch (error) {
        showImportStatus(error.message, "error");
      }
    });
    item.append(label, date, removeButton);
    pendingImportsList.append(item);
  });
  if (!imports.length) {
    const empty = document.createElement("li");
    empty.textContent = "Não existem importações locais pendentes.";
    pendingImportsList.append(empty);
  }
}

function text(value) {
  return String(value ?? "").trim();
}

function number(value, field, rowNumber, { minimum = -Infinity, required = false } = {}) {
  if (value === "" || value == null) {
    if (required) throw new Error(`Linha ${rowNumber}: ${field} é obrigatório.`);
    return 0;
  }
  const parsed = typeof value === "number"
    ? value
    : Number(text(value).replace(/\s/g, "").replace(",", "."));
  if (!Number.isFinite(parsed) || parsed < minimum || Math.round(parsed * 100) !== parsed * 100) {
    throw new Error(`Linha ${rowNumber}: ${field} tem de ser um número válido com até duas casas decimais.`);
  }
  return parsed;
}

function date(value, field, rowNumber) {
  if (value === "" || value == null) {
    throw new Error(`Linha ${rowNumber}: ${field} é obrigatório.`);
  }
  if (typeof value === "number") {
    const parsedDate = new Date(Date.UTC(1899, 11, 30) + value * 86400000);
    if (!Number.isFinite(parsedDate.getTime())) {
      throw new Error(`Linha ${rowNumber}: ${field} não é uma data válida.`);
    }
    return parsedDate.toISOString().slice(0, 10);
  }
  const raw = text(value);
  const iso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return validateDateParts(Number(iso[1]), Number(iso[2]), Number(iso[3]), field, rowNumber);
  const portuguese = raw.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
  if (portuguese) {
    return validateDateParts(
      Number(portuguese[3]), Number(portuguese[2]), Number(portuguese[1]), field, rowNumber,
    );
  }
  throw new Error(`Linha ${rowNumber}: ${field} deve usar AAAA-MM-DD ou DD/MM/AAAA.`);
}

function validateDateParts(year, month, day, field, rowNumber) {
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1
    || parsed.getUTCDate() !== day) {
    throw new Error(`Linha ${rowNumber}: ${field} não é uma data válida.`);
  }
  return parsed.toISOString().slice(0, 10);
}

function readOptionalBoolean(value, rowNumber) {
  if (value === "" || value == null) return true;
  if (typeof value === "boolean") return value;
  const normalized = text(value).toLowerCase();
  if (["true", "1", "sim", "yes"].includes(normalized)) return true;
  if (["false", "0", "não", "nao", "no"].includes(normalized)) return false;
  throw new Error(`Linha ${rowNumber}: isActive deve ser verdadeiro ou falso.`);
}

function mapRows(type, records) {
  if (records.length > 5000) {
    throw new Error("Cada importação pode conter até 5.000 linhas.");
  }
  if (type === "clients") {
    return records.map((row) => {
      const name = text(row.name);
      const email = text(row.email) || null;
      const phone = text(row.phone) || null;
      const taxNumber = text(row.taxnumber) || null;
      if (!name || name.length > 200) {
        throw new Error(`Linha ${row.__rowNumber}: name é obrigatório e pode ter até 200 caracteres.`);
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error(`Linha ${row.__rowNumber}: email não é válido.`);
      }
      if (email?.length > 254 || phone?.length > 30 || taxNumber?.length > 50) {
        throw new Error(`Linha ${row.__rowNumber}: email, phone ou taxNumber excede o limite permitido.`);
      }
      return {
        name,
        email,
        phone,
        taxNumber,
        __rowNumber: row.__rowNumber,
      };
    });
  }
  if (type === "products") {
    return records.map((row) => {
      const name = text(row.name);
      const description = text(row.description) || null;
      if (!name || name.length > 200) {
        throw new Error(`Linha ${row.__rowNumber}: name é obrigatório e pode ter até 200 caracteres.`);
      }
      if (description?.length > 1000) {
        throw new Error(`Linha ${row.__rowNumber}: description pode ter até 1.000 caracteres.`);
      }
      const currency = text(row.currency).toUpperCase() || "AOA";
      if (!/^[A-Z]{3}$/.test(currency)) {
        throw new Error(`Linha ${row.__rowNumber}: currency deve ser um código de três letras.`);
      }
      return {
        name,
        description,
        unitPrice: number(row.unitprice, "unitPrice", row.__rowNumber, { minimum: 0, required: true }),
        currency,
        isActive: readOptionalBoolean(row.isactive, row.__rowNumber),
        __rowNumber: row.__rowNumber,
      };
    });
  }
  return mapInvoiceRows(records);
}

function mapInvoiceRows(records) {
  const invoices = new Map();
  records.forEach((row) => {
    const invoiceNumber = text(row.invoicenumber);
    const clientEmail = text(row.clientemail).toLowerCase();
    const description = text(row.description);
    const rowNumber = row.__rowNumber;
    if (!invoiceNumber || invoiceNumber.length > 50 || !clientEmail
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail) || !description
      || description.length > 500) {
      throw new Error(`Linha ${rowNumber}: invoiceNumber, clientEmail e description são obrigatórios.`);
    }
    const status = text(row.status) || "Pendente";
    if (!["Pago", "Pendente", "Vencido", "Rascunho"].includes(status)) {
      throw new Error(`Linha ${rowNumber}: status inválido.`);
    }
    const currency = text(row.currency).toUpperCase() || "AOA";
    if (!/^[A-Z]{3}$/.test(currency)) {
      throw new Error(`Linha ${rowNumber}: currency deve ser um código de três letras.`);
    }
    const current = {
      invoiceNumber,
      clientEmail,
      issueDate: date(row.issuedate, "issueDate", rowNumber),
      dueDate: date(row.duedate, "dueDate", rowNumber),
      status,
      currency,
      taxRate: number(row.taxrate, "taxRate", rowNumber, { minimum: 0 }),
      discount: number(row.discount, "discount", rowNumber, { minimum: 0 }),
      items: [],
    };
    if (current.taxRate > 100) {
      throw new Error(`Linha ${rowNumber}: taxRate deve estar entre 0 e 100.`);
    }
    if (current.dueDate < current.issueDate) {
      throw new Error(`Linha ${rowNumber}: dueDate não pode ser anterior a issueDate.`);
    }
    const key = invoiceNumber.toLowerCase();
    let invoice = invoices.get(key);
    if (invoice && ["clientEmail", "issueDate", "dueDate", "status", "currency", "taxRate", "discount"]
      .some((field) => invoice[field] !== current[field])) {
      throw new Error(`Linha ${rowNumber}: os dados do cabeçalho diferem para a factura ${invoiceNumber}.`);
    }
    if (!invoice) {
      invoice = current;
      invoices.set(key, invoice);
    }
    if (invoice.items.length >= 100) {
      throw new Error(`A factura ${invoiceNumber} excede o limite de 100 artigos.`);
    }
    invoice.items.push({
      description,
      quantity: number(row.quantity, "quantity", rowNumber, { minimum: 0.01, required: true }),
      unitPrice: number(row.unitprice, "unitPrice", rowNumber, { minimum: 0, required: true }),
      productName: text(row.productname) || null,
    });
  });
  return [...invoices.values()];
}

async function loadExisting(route) {
  const response = await window.finoraApi.request(`/${route}`);
  return response.data;
}

function findClient(clients, client) {
  const email = client.email?.toLowerCase();
  const taxNumber = client.taxNumber?.toLowerCase();
  const matches = clients.filter((existing) =>
    (email && existing.email?.toLowerCase() === email)
      || (taxNumber && existing.taxNumber?.toLowerCase() === taxNumber)
      || (!email && !taxNumber
        && existing.name.toLowerCase() === client.name.toLowerCase()),
  );
  if (matches.length > 1) {
    throw new Error(`Não é possível identificar unicamente o cliente "${client.name}".`);
  }
  return matches[0] || null;
}

function findProduct(products, product) {
  return products.find((existing) =>
    existing.name.toLowerCase() === product.name.toLowerCase()
      && existing.currency.toUpperCase() === product.currency
      && Number(existing.unitPrice) === product.unitPrice,
  );
}

async function importClients(rows) {
  const clients = await loadExisting("clients");
  let added = 0;
  let skipped = 0;
  for (const row of rows) {
    if (findClient(clients, row)) {
      skipped += 1;
      continue;
    }
    const { __rowNumber, ...input } = row;
    const response = await window.finoraApi.request("/clients", {
      method: "POST",
      body: JSON.stringify(input),
    });
    clients.push(response.data);
    added += 1;
  }
  return { added, skipped };
}

async function importProducts(rows) {
  const products = await loadExisting("products");
  let added = 0;
  let skipped = 0;
  for (const row of rows) {
    if (findProduct(products, row)) {
      skipped += 1;
      continue;
    }
    const { __rowNumber, ...input } = row;
    const response = await window.finoraApi.request("/products", {
      method: "POST",
      body: JSON.stringify(input),
    });
    products.push(response.data);
    added += 1;
  }
  return { added, skipped };
}

async function importInvoices(rows) {
  const [clients, products, existingInvoices] = await Promise.all([
    loadExisting("clients"),
    loadExisting("products"),
    loadExisting("invoices?take=500"),
  ]);
  const user = window.finoraAuth.user;
  if (!Number.isInteger(user?.companyId) || user.companyId < 1) {
    throw new Error("Não foi possível determinar a empresa da sessão.");
  }
  let added = 0;
  let skipped = 0;
  for (const row of rows) {
    if (existingInvoices.some((invoice) =>
      invoice.invoiceNumber.toLowerCase() === row.invoiceNumber.toLowerCase(),
    )) {
      skipped += 1;
      continue;
    }
    const client = clients.find((item) =>
      item.email?.toLowerCase() === row.clientEmail,
    );
    if (!client) {
      throw new Error(`O cliente ${row.clientEmail} da factura ${row.invoiceNumber} não existe.`);
    }
    const items = row.items.map((item) => {
      const productMatches = item.productName
        ? products.filter((candidate) =>
          candidate.name.toLowerCase() === item.productName.toLowerCase(),
        )
        : [];
      if (productMatches.length > 1) {
        throw new Error(`O produto "${item.productName}" da factura ${row.invoiceNumber} não é único.`);
      }
      if (item.productName && productMatches.length === 0) {
        throw new Error(`O produto "${item.productName}" da factura ${row.invoiceNumber} não existe.`);
      }
      const product = productMatches[0];
      return {
        productId: product?.id ?? null,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      };
    });
    const response = await window.finoraApi.request("/invoices", {
      method: "POST",
      body: JSON.stringify({
        invoiceNumber: row.invoiceNumber,
        companyId: user.companyId,
        clientId: client.id,
        issueDate: row.issueDate,
        dueDate: row.dueDate,
        status: row.status,
        currency: row.currency,
        taxRate: row.taxRate,
        discount: row.discount,
        items,
      }),
    });
    existingInvoices.push(response.data);
    added += 1;
  }
  return { added, skipped };
}

async function importBatch(batch) {
  if (batch.type === "clients") return importClients(batch.rows);
  if (batch.type === "products") return importProducts(batch.rows);
  return importInvoices(batch.rows);
}

async function refreshPendingImports() {
  const imports = await window.finoraLocalData.listPendingImports();
  renderPendingImports(imports);
  return imports;
}

async function syncPendingImports() {
  if (window.finoraAuth.isOffline || !navigator.onLine) {
    throw new Error("Inicie sessão com a base de dados disponível para sincronizar.");
  }
  const pending = (await refreshPendingImports()).sort(
    (left, right) => entityOrder[left.type] - entityOrder[right.type]
      || left.createdAt.localeCompare(right.createdAt),
  );
  let totalAdded = 0;
  let totalSkipped = 0;
  for (const batch of pending) {
    const result = await importBatch(batch);
    totalAdded += result.added;
    totalSkipped += result.skipped;
    await window.finoraLocalData.removePendingImport(batch.id);
    await refreshPendingImports();
  }
  return { added: totalAdded, skipped: totalSkipped };
}

function updateImportDescription() {
  importColumns.textContent = `Cabeçalhos: ${importDefinitions[importType.value].headers}. Os nomes das colunas não distinguem maiúsculas de minúsculas.`;
}

function renderLiveData(type, records) {
  const columns = type === "clients"
    ? [["name", "Nome"], ["email", "E-mail"], ["phone", "Telefone"], ["taxNumber", "NIF"]]
    : type === "products"
      ? [["name", "Nome"], ["description", "Descrição"], ["unitPrice", "Preço"], ["currency", "Moeda"]]
      : [["invoiceNumber", "Factura"], ["clientName", "Cliente"], ["status", "Estado"], ["total", "Total"]];
  liveDataHead.replaceChildren();
  liveDataRows.replaceChildren();
  const headerRow = document.createElement("tr");
  columns.forEach(([, label]) => {
    const header = document.createElement("th");
    header.scope = "col";
    header.textContent = label;
    headerRow.append(header);
  });
  liveDataHead.append(headerRow);
  records.slice(0, 20).forEach((record) => {
    const row = document.createElement("tr");
    columns.forEach(([key]) => {
      const cell = document.createElement("td");
      const value = record[key];
      cell.textContent = key === "unitPrice" || key === "total"
        ? `${Number(value || 0).toLocaleString(document.documentElement.lang || "pt-AO", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} ${record.currency || ""}`.trim()
        : text(value) || "—";
      row.append(cell);
    });
    liveDataRows.append(row);
  });
  liveDataDescription.textContent = `${records.length} registo(s) na base de dados; a mostrar até 20.`;
  if (!records.length) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = columns.length;
    emptyCell.textContent = "Ainda não existem registos deste tipo.";
    emptyRow.append(emptyCell);
    liveDataRows.append(emptyRow);
  }
}

function routeForType(type) {
  return type === "invoices" ? "invoices?take=500" : type;
}

function canViewType(type) {
  const permissions = new Set(window.finoraAuth.user?.permissions || []);
  return permissions.has(`${type}.view`) || permissions.has(`${type}.manage`);
}

function downloadTemplate() {
  const definition = importDefinitions[importType.value];
  const file = new Blob([`\uFEFF${definition.template}\n`], {
    type: "text/csv;charset=utf-8",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = `finora-${importType.value}-template.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

async function pollForLiveChanges() {
  if (window.finoraAuth.isOffline || document.hidden || !navigator.onLine) return;
  const user = window.finoraAuth.user;
  const permissions = new Set(user?.permissions || []);
  const routes = [
    ["clients", "clients.view"],
    ["products", "products.view"],
    ["invoices?take=500", "invoices.view"],
  ].filter(([, permission]) =>
    permissions.has(permission) || permissions.has(permission.replace(".view", ".manage")),
  );
  try {
    const data = await Promise.all(routes.map(async ([route]) => [
      route,
      await loadExisting(route),
    ]));
    const changed = data.filter(([route, records]) => {
      const fingerprint = JSON.stringify(records);
      const previous = liveFingerprints.get(route);
      liveFingerprints.set(route, fingerprint);
      return previous !== undefined && previous !== fingerprint;
    });
    if (changed.length) {
      importLiveStatus.textContent = "Os dados foram actualizados noutra sessão.";
      document.dispatchEvent(new CustomEvent("finora:dataChanged", {
        detail: { routes: changed.map(([route]) => route) },
      }));
    } else if (liveFingerprints.size) {
      importLiveStatus.textContent = "A acompanhar actualizações de outras sessões.";
    }
    if (canViewType(importType.value)) {
      const currentRoute = routeForType(importType.value);
      const currentRecords = data.find(([route]) => route === currentRoute)?.[1];
      if (currentRecords) renderLiveData(importType.value, currentRecords);
    } else {
      liveDataDescription.textContent = "A sua conta não tem permissão para consultar estes registos.";
    }
  } catch (error) {
    importLiveStatus.textContent = `Não foi possível verificar actualizações: ${error.message}`;
    liveDataDescription.textContent = error.message;
  }
}

importType.addEventListener("change", () => {
  updateImportDescription();
  pollForLiveChanges();
});
document.getElementById("downloadTemplate").addEventListener("click", downloadTemplate);

importForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!importForm.reportValidity()) return;
  const submitButton = document.getElementById("importSubmit");
  submitButton.disabled = true;
  showImportStatus("A ler e validar o ficheiro…");
  try {
    const workbook = await window.finoraExcel.readFirstWorksheet(excelFile.files[0]);
    const rows = mapRows(importType.value, workbook.records);
    if (!rows.length) throw new Error("Não foram encontrados registos para importar.");
    const batch = await window.finoraLocalData.enqueueImport(importType.value, rows);
    await refreshPendingImports();
    if (window.finoraAuth.isOffline) {
      showImportStatus(
        `${rows.length} registo(s) guardados localmente. Serão sincronizados após iniciar sessão com a base de dados disponível.`,
        "success",
      );
      importForm.reset();
      updateImportDescription();
      return;
    }
    showImportStatus(`A importar ${rows.length} registo(s) da folha "${workbook.sheetName}"…`);
    const result = await importBatch(batch);
    await window.finoraLocalData.removePendingImport(batch.id);
    await refreshPendingImports();
    showImportStatus(
      `Importação concluída: ${result.added} adicionado(s), ${result.skipped} já existente(s).`,
      "success",
    );
    document.dispatchEvent(new CustomEvent("finora:dataChanged", {
      detail: { routes: [importType.value] },
    }));
    importForm.reset();
    updateImportDescription();
    await pollForLiveChanges();
  } catch (error) {
    showImportStatus(error.message, "error");
  } finally {
    submitButton.disabled = false;
  }
});

syncImportsButton.addEventListener("click", async () => {
  syncImportsButton.disabled = true;
  showImportStatus("A sincronizar as importações pendentes…");
  try {
    const result = await syncPendingImports();
    showImportStatus(
      `Sincronização concluída: ${result.added} adicionado(s), ${result.skipped} já existente(s).`,
      "success",
    );
    document.dispatchEvent(new CustomEvent("finora:dataChanged", {
      detail: { routes: ["clients", "products", "invoices"] },
    }));
  } catch (error) {
    showImportStatus(error.message, "error");
  } finally {
    syncImportsButton.disabled = false;
  }
});

window.finoraAuth.ready.then(async () => {
  updateImportDescription();
  await refreshPendingImports();
  if (window.finoraAuth.isOffline) {
    liveDataPanel.hidden = true;
  } else {
    await pollForLiveChanges();
    livePollTimer = window.setInterval(pollForLiveChanges, 5000);
    window.addEventListener("online", pollForLiveChanges);
  }
}).catch((error) => {
  showImportStatus(error.message, "error");
});

window.addEventListener("pagehide", () => window.clearInterval(livePollTimer));
