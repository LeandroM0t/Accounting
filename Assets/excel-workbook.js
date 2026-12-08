(() => {
  const relationshipNamespace =
    "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

  function parseXml(text, label) {
    const document = new DOMParser().parseFromString(text, "application/xml");
    if (document.querySelector("parsererror")) {
      throw new Error(`The Excel workbook contains invalid ${label} XML.`);
    }
    return document;
  }

  function pathForWorksheet(target) {
    const path = target.replace(/^\/+/, "");
    return path.startsWith("xl/") ? path : `xl/${path}`;
  }

  function columnIndex(reference) {
    const letters = reference.match(/^[A-Z]+/i)?.[0];
    if (!letters) throw new Error("The workbook contains an invalid cell reference.");
    let index = 0;
    for (const letter of letters.toUpperCase()) {
      index = index * 26 + letter.charCodeAt(0) - 64;
    }
    return index - 1;
  }

  async function readFirstWorksheet(file) {
    if (!file.name.toLowerCase().endsWith(".xlsx")) {
      throw new Error("Choose an Excel workbook in .xlsx format.");
    }
    if (file.size > 20 * 1024 * 1024) {
      throw new Error("Excel files must be 20 MB or smaller.");
    }
    if (!window.fflate?.unzipSync) {
      throw new Error("The local Excel reader is unavailable.");
    }

    let archive;
    try {
      archive = window.fflate.unzipSync(new Uint8Array(await file.arrayBuffer()));
    } catch {
      throw new Error("The file could not be opened as an Excel workbook.");
    }
    const decoder = new TextDecoder();
    const textFile = (path) => {
      const bytes = archive[path];
      return bytes ? decoder.decode(bytes) : null;
    };
    const workbookText = textFile("xl/workbook.xml");
    const relationshipText = textFile("xl/_rels/workbook.xml.rels");
    if (!workbookText || !relationshipText) {
      throw new Error("This file is missing the Excel workbook structure.");
    }

    const workbook = parseXml(workbookText, "workbook");
    const relationships = parseXml(relationshipText, "relationship");
    const sheet = workbook.getElementsByTagNameNS("*", "sheet")[0];
    if (!sheet) throw new Error("The workbook has no worksheets.");
    const relationId = sheet.getAttributeNS(relationshipNamespace, "id")
      || sheet.getAttribute("r:id");
    const relationship = [...relationships.getElementsByTagNameNS("*", "Relationship")]
      .find((entry) => entry.getAttribute("Id") === relationId);
    if (!relationship?.getAttribute("Target")) {
      throw new Error("The workbook's first worksheet could not be located.");
    }
    const worksheetText = textFile(pathForWorksheet(relationship.getAttribute("Target")));
    if (!worksheetText) throw new Error("The workbook's first worksheet is missing.");

    const sharedStrings = [];
    const sharedText = textFile("xl/sharedStrings.xml");
    if (sharedText) {
      const sharedDocument = parseXml(sharedText, "shared strings");
      for (const item of sharedDocument.getElementsByTagNameNS("*", "si")) {
        sharedStrings.push([...item.getElementsByTagNameNS("*", "t")]
          .map((node) => node.textContent || "")
          .join(""));
      }
    }

    const worksheet = parseXml(worksheetText, "worksheet");
    const rows = [...worksheet.getElementsByTagNameNS("*", "row")].map((row) => {
      const values = [];
      for (const cell of row.getElementsByTagNameNS("*", "c")) {
        const index = columnIndex(cell.getAttribute("r"));
        const type = cell.getAttribute("t");
        let value = cell.getElementsByTagNameNS("*", "v")[0]?.textContent ?? "";
        if (type === "s") {
          value = sharedStrings[Number(value)] ?? "";
        } else if (type === "inlineStr") {
          value = [...cell.getElementsByTagNameNS("*", "t")]
            .map((node) => node.textContent || "")
            .join("");
        } else if (type === "b") {
          value = value === "1";
        } else if (value !== "" && Number.isFinite(Number(value))) {
          value = Number(value);
        }
        values[index] = value;
      }
      return values;
    });
    const nonEmptyRows = rows.filter((row) => row.some(
      (value) => value !== undefined && value !== "",
    ));
    if (nonEmptyRows.length < 2) {
      throw new Error("The first worksheet must contain a header row and at least one data row.");
    }

    const headers = nonEmptyRows[0].map((value) =>
      String(value ?? "").trim().toLowerCase(),
    );
    if (headers.some((header) => !header)) {
      throw new Error("Every column in the header row must have a name.");
    }
    const records = nonEmptyRows.slice(1).map((row, rowIndex) => {
      const record = {};
      headers.forEach((header, index) => {
        record[header] = row[index] ?? "";
      });
      record.__rowNumber = rowIndex + 2;
      return record;
    });
    return { sheetName: sheet.getAttribute("name") || "Sheet1", records };
  }

  window.finoraExcel = { readFirstWorksheet };
})();
