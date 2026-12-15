// Ambos temas conservan el texto nativo y el mismo orden de lectura.
export async function buildCV(data, sections, dark = false) {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
    const margin = 38;
    const width = pdf.internal.pageSize.getWidth();
    const available = width - 2 * margin;
    const height = pdf.internal.pageSize.getHeight();
    const bottom = height - margin;
    const primary = dark ? "#f0f4ff" : "#191919";
    const secondary = dark ? "#adbed6" : "#414141";
    let y = margin;
    const name = data.cvHeader.name.join(" ");
    pdf.setProperties({ title: name + " - CV", author: name });

    function font(size, style = "normal", color = primary) {
        pdf.setFont("helvetica", style).setFontSize(size).setTextColor(color);
    }

    function startPage() {
        if (dark) pdf.setFillColor("#161c26").rect(0, 0, width, height, "F");
        y = margin;
    }

    function nextPage() {
        pdf.addPage();
        startPage();
    }

    function center(text, size, style, color) {
        font(size, style, color);
        pdf.text(text, width / 2, y + size, { align: "center" });
        y += size + 4;
    }

    startPage();
    center(name, 22, "bold");
    center(data.cvHeader.subtitle, 11, "normal", secondary);
    const contacts = [{ label: data.cvHeader.location }, ...data.contactLinks];
    font(9.5, "normal", secondary);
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
    center(data.personalData.join("  ·  "), 9.5, "normal", secondary);

    // Medir cada entrada entera antes de dibujar para evitar cortes entre páginas.
    function layout(item) {
        const lines = [];
        function paragraph(value, size, indent = 0, color = primary) {
            if (!value) return;
            font(size);
            for (const text of pdf.splitTextToSize(value, available - indent - 5)) {
                lines.push({ text, size, indent, color });
            }
        }
        if (item.title) lines.push({ text: item.title, style: "bold", size: 10.5 });
        if (item.subtitle) lines.push({ text: item.subtitle, style: "italic", date: item.date, size: 10 });
        if (item.description) {
            const first = lines.length;
            paragraph(item.description, 10, 10);
            lines[first].bullet = true;
        }
        paragraph(item.details, 10, 0, secondary);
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

    function drawLine({ text, style, size, color, indent = 0, date, prefix, href, bullet }) {
        y += size;
        if (prefix || bullet) {
            font(size, "bold");
            pdf.text(prefix || "•", margin, y);
            if (href) pdf.link(margin, y - size, indent, size + 2, { url: new URL(href, "https://rrad.dev").href });
        }
        font(size, style, color);
        pdf.text(text, margin + indent, y);
        if (date) {
            font(9.5, "normal", secondary);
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
                pdf.setDrawColor(dark ? "#8fa3c0" : "#878787").setLineWidth(0.55).line(margin, y, width - margin, y);
                y += 5;
            } else if (y > margin) {
                y += gap;
            }
            lines.forEach(drawLine);
        });
    }
    return pdf;
}
