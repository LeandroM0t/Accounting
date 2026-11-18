(() => {
    const invoiceRows = document.getElementById("invoiceRows");
    if (!invoiceRows) return;

    function getInvoice(row) {
        const cells = [...row.cells];
        const number = row.querySelector("td strong")?.textContent.trim();
        const clientDetails = row.querySelector(".client-cell > span");
        const amountCell = row.querySelector(".amount-cell");
        const status = row.querySelector(".status-pill")?.textContent
            .replace(/^[•\s]+/, "")
            .trim() || row.dataset.status || "Pendente";

        if (!number || !number.startsWith("INV-")) return null;

        return {
            number,
            clientName: clientDetails?.childNodes[0]?.textContent.trim() || "Cliente",
            email: clientDetails?.querySelector("small")?.textContent.trim() || "",
            amount: amountCell?.textContent.trim() || "",
            status,
            dueDate: cells[5]?.textContent.trim() || "Não indicada"
        };
    }

    function pdfSafeText(value) {
        return String(value)
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^\x20-\x7E]/g, "?")
            .replace(/\\/g, "\\\\")
            .replace(/\(/g, "\\(")
            .replace(/\)/g, "\\)");
    }

    function createInvoicePdf(invoice) {
        const lines = [
            { text: "FINORA", size: 24, x: 48, y: 780 },
            { text: "FACTURA", size: 15, x: 48, y: 728 },
            { text: invoice.number, size: 12, x: 48, y: 701 },
            { text: `Cliente: ${invoice.clientName}`, size: 11, x: 48, y: 648 },
            { text: `E-mail: ${invoice.email || "Nao indicado"}`, size: 10, x: 48, y: 626 },
            { text: `Estado: ${invoice.status}`, size: 10, x: 48, y: 590 },
            { text: `Vencimento: ${invoice.dueDate}`, size: 10, x: 48, y: 568 },
            { text: `Total: ${invoice.amount || "Nao indicado"}`, size: 16, x: 48, y: 510 },
            { text: "Documento gerado pela Finora.", size: 9, x: 48, y: 80 }
        ];
        const content = [
            "0.04 0.18 0.32 rg",
            "48 748 499 2 re f",
            ...lines.map((line) =>
                `BT /F1 ${line.size} Tf 1 0 0 1 ${line.x} ${line.y} Tm (${pdfSafeText(line.text)}) Tj ET`
            )
        ].join("\n");
        const objects = [
            "<< /Type /Catalog /Pages 2 0 R >>",
            "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
            "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
            "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
            `<< /Length ${content.length} >>\nstream\n${content}\nendstream`
        ];
        let pdf = "%PDF-1.4\n";
        const offsets = [0];

        objects.forEach(function (object, index) {
            offsets.push(pdf.length);
            pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
        });

        const xrefOffset = pdf.length;
        pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
        offsets.slice(1).forEach(function (offset) {
            pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
        });
        pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
        return new Blob([pdf], { type: "application/pdf" });
    }

    function createInvoiceDialog() {
        const dialog = document.createElement("dialog");
        dialog.className = "invoice-dialog invoice-pdf-dialog";
        dialog.id = "invoicePdfDialog";
        dialog.setAttribute("aria-labelledby", "invoicePdfTitle");
        dialog.innerHTML = `
            <form method="dialog">
                <div class="dialog-heading">
                    <div>
                        <span class="invoice-company-label">ADMINISTRAÇÃO · ST. ANDREWS</span>
                        <h2 id="invoicePdfTitle">Factura</h2>
                        <p id="invoicePdfDescription">Documento PDF</p>
                    </div>
                    <button class="dialog-close" type="submit" value="close" aria-label="Fechar factura">×</button>
                </div>
                <iframe class="invoice-pdf-frame" id="invoicePdfFrame" title="Documento da factura"></iframe>
                <div class="dialog-actions">
                    <a class="button button-secondary" id="downloadInvoicePdf" download>Descarregar PDF</a>
                    <button class="button button-secondary" type="submit" value="close">Fechar</button>
                </div>
            </form>
        `;
        document.body.append(dialog);
        return dialog;
    }

    const invoiceDialog = createInvoiceDialog();
    const pdfFrame = invoiceDialog.querySelector("#invoicePdfFrame");
    const downloadLink = invoiceDialog.querySelector("#downloadInvoicePdf");
    let currentPdfUrl = null;

    function releasePdf() {
        const previousUrl = currentPdfUrl;
        currentPdfUrl = null;
        pdfFrame.src = "about:blank";
        downloadLink.removeAttribute("href");
        downloadLink.removeAttribute("download");
        if (previousUrl) window.setTimeout(() => URL.revokeObjectURL(previousUrl), 1000);
    }

    function openInvoice(row) {
        const invoice = getInvoice(row);
        if (!invoice) return;

        releasePdf();
        document.getElementById("invoicePdfTitle").textContent = invoice.number;
        pdfFrame.title = `Factura ${invoice.number} em PDF`;
        downloadLink.download = `${invoice.number}.pdf`;
        currentPdfUrl = URL.createObjectURL(createInvoicePdf(invoice));
        pdfFrame.src = currentPdfUrl;
        downloadLink.href = currentPdfUrl;
        invoiceDialog.showModal();
    }

    function decorateRows() {
        invoiceRows.querySelectorAll("tr").forEach(function (row) {
            const invoice = getInvoice(row);
            if (!invoice) return;
            row.dataset.invoicePdf = "true";
            row.tabIndex = 0;
            row.setAttribute("aria-label", `Abrir factura ${invoice.number} em PDF`);
        });
    }

    invoiceDialog.addEventListener("close", releasePdf);

    invoiceRows.addEventListener("click", function (event) {
        const row = event.target.closest("tr[data-invoice-pdf]");
        if (!row || event.target.closest('input[type="checkbox"]')) return;
        if (event.target.closest("a")) event.preventDefault();
        openInvoice(row);
    });

    invoiceRows.addEventListener("keydown", function (event) {
        const row = event.target.closest("tr[data-invoice-pdf]");
        if (event.target !== row || (event.key !== "Enter" && event.key !== " ")) return;
        event.preventDefault();
        openInvoice(row);
    });

    decorateRows();
    new MutationObserver(decorateRows).observe(invoiceRows, { childList: true });
})();
