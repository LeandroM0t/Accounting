(() => {
  const databaseName = "finora-local-workspace";
  const storeName = "pending-imports";
  const fallbackKey = "finora.local-workspace.pending-imports";

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(storeName, { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function withStore(mode, callback) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      let result;
      try {
        result = callback(store);
      } catch (error) {
        database.close();
        reject(error);
        return;
      }
      transaction.oncomplete = () => {
        database.close();
        resolve(result?.result);
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error);
      };
      transaction.onabort = () => {
        database.close();
        reject(transaction.error || new Error("The local import could not be saved."));
      };
    });
  }

  function readFallbackImports() {
    try {
      return JSON.parse(localStorage.getItem(fallbackKey) || "[]");
    } catch (error) {
      throw new Error(`Local browser storage is unavailable: ${error.message}`);
    }
  }

  function writeFallbackImports(imports) {
    try {
      localStorage.setItem(fallbackKey, JSON.stringify(imports));
    } catch (error) {
      throw new Error(`Could not save this import in local browser storage: ${error.message}`);
    }
  }

  async function enqueueImport(type, rows) {
    const record = {
      id: crypto.randomUUID(),
      type,
      rows,
      createdAt: new Date().toISOString(),
    };
    try {
      record.storage = "indexeddb";
      await withStore("readwrite", (store) => store.add(record));
    } catch {
      record.storage = "localStorage";
      const imports = readFallbackImports();
      imports.push(record);
      writeFallbackImports(imports);
    }
    return record;
  }

  async function listPendingImports() {
    let indexedImports = [];
    try {
      const database = await openDatabase();
      indexedImports = await new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, "readonly");
        const request = transaction.objectStore(storeName).getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        transaction.oncomplete = () => database.close();
        transaction.onerror = () => {
          database.close();
          reject(transaction.error);
        };
      });
    } catch {
      indexedImports = [];
    }
    return [...indexedImports, ...readFallbackImports()].sort(
      (left, right) => left.createdAt.localeCompare(right.createdAt),
    );
  }

  async function removePendingImport(id) {
    const pending = await listPendingImports();
    const record = pending.find((item) => item.id === id);
    if (record?.storage === "localStorage") {
      writeFallbackImports(readFallbackImports().filter((item) => item.id !== id));
      return;
    }
    if (record) {
      await withStore("readwrite", (store) => store.delete(id));
    }
  }

  window.finoraLocalData = {
    enqueueImport,
    listPendingImports,
    removePendingImport,
  };
})();
