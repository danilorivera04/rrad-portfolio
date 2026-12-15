// Texto nativo en orden de lectura, independiente del tema y del ancho de pantalla.
export async function buildCV(data, sections) {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
    const margin = 38;
    const width = pdf.internal.pageSize.getWidth();
    const available = width - 2 * margin;
    const bottom = pdf.internal.pageSize.getHeight() - margin;
    let y = margin;
    const name = data.cvHeader.name.join(" ");
    pdf.setProperties({ title: name + " - CV", author: name });

    function font(size, style = "normal", gray = 25) {
        pdf.setFont("helvetica", style).setFontSize(size).setTextColor(gray);
    }

    function nextPage() {
        pdf.addPage();
        y = margin;
    }

    function center(text, size, style, gray) {
        font(size, style, gray);
        pdf.text(text, width / 2, y + size, { align: "center" });
        y += size + 4;
    }

    center(name, 22, "bold");
    center(data.cvHeader.subtitle, 11, "normal", 60);
    const contacts = [{ label: data.cvHeader.location }, ...data.contactLinks];
    font(9.5, "normal", 55);
    for (const row of [contacts.slice(0, 4), contacts.slice(4)]) {
        const separator = "  ·  ";
        const labels = row.map(contact => contact.label).join(separator);
        let x = (width - pdf.getTextWidth(labels)) / 2;
        y += 12;
        pdf.text(labels, x, y);
        for (const { label, href } of row) {
            if (href) pdf.link(x, y - 9, pdf.getTextWidth(label), 11, { url: href });
            x += pdf.getTextWidth(label + separator);
        }
    }
    y += 3;
    center(data.personalData.join("  ·  "), 9.5, "normal", 55);

    // Medir cada entrada entera antes de dibujar para evitar cortes entre páginas.
    function layout(item) {
        const lines = [];
        function paragraph(value, size, indent = 0, gray = 25) {
            if (!value) return;
            font(size);
            for (const text of pdf.splitTextToSize(value, available - indent - 5)) {
                lines.push({ text, size, indent, gray });
            }
        }
        if (item.title) lines.push({ text: item.title, style: "bold", size: 10.5 });
        if (item.subtitle) lines.push({ text: item.subtitle, style: "italic", date: item.date, size: 10 });
        if (item.description) {
            const first = lines.length;
            paragraph(item.description, 10, 10);
            lines[first].bullet = true;
        }
        paragraph(item.details, 10, 0, 65);
        if (item.prefix) {
            font(10, "bold");
            const indent = pdf.getTextWidth(item.prefix + ": ");
            paragraph(item.text, 10, indent);
            lines[0].prefix = item.prefix + ":";
            lines[0].href = item.href;
        } else {
            paragraph(item.text, item.list ? 9.5 : 10);
        }
        return lines;
    }

    function drawLine({ text, style, size, gray, indent = 0, date, prefix, href, bullet }) {
        y += size;
        if (prefix || bullet) {
            font(size, "bold");
            pdf.text(prefix || "•", margin, y);
            if (href) pdf.link(margin, y - size, indent, size + 2, { url: new URL(href, "https://rrad.dev").href });
        }
        font(size, style, gray);
        pdf.text(text, margin + indent, y);
        if (date) {
            font(9.5, "normal", 75);
            pdf.text(date, width - margin, y, { align: "right" });
        }
        y += 3.25;
    }

    for (const section of sections) {
        if (section.newPage) nextPage();
        section.items.forEach((item, index) => {
            const lines = layout(item);
            const height = lines.reduce((total, line) => total + line.size + 3.25, 0);
            const gap = index === 0 ? 30 : item.title ? 7 : 2;
            if (y + gap + height > bottom) nextPage();
            if (index === 0) {
                if (y > margin) y += 9;
                center(section.label.toUpperCase(), 11, "bold");
                pdf.setDrawColor(135).setLineWidth(0.55).line(margin, y, width - margin, y);
                y += 5;
            } else if (y > margin) {
                y += gap;
            }
            lines.forEach(drawLine);
        });
    }
    return pdf;
}
