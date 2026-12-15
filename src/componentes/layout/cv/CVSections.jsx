function CVEntry({ title, date, subtitle, description, details, prefix, href, hint, text }) {
    if (text) return (
        <p>
            {prefix && <strong>{href
                ? <a href={href} title={hint} target="_blank" rel="noopener noreferrer">{prefix}</a>
                : prefix}: </strong>}
            {text}
        </p>
    );

    return (
        <article>
            <h3>{title}</h3>
            {subtitle && <div className="cv-position"><em>{subtitle}</em><span>{date}</span></div>}
            {description && <ul><li>{description}</li></ul>}
            {details && <p className="cv-details">{details}</p>}
        </article>
    );
}

export function CVSection({ label, items, newPage }) {
    return (
        <section className={newPage ? "cv-break" : undefined}>
            <h2>{label}</h2>
            {items.map(item => <CVEntry key={item.title || item.text} {...item} />)}
        </section>
    );
}
