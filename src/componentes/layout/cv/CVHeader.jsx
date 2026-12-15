const CVHeader = ({ data }) => (
    <header className="cv-header">
        <h1>{data.cvHeader.name.join(" ")}</h1>
        <p>{data.cvHeader.subtitle}</p>
        <div className="cv-contacts">
            <span>{data.cvHeader.location}</span>
            {data.contactLinks.map(({ href, label, external }) => (
                <a key={href} href={href} target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}>{label}</a>
            ))}
        </div>
        <p aria-label={data.personalDataLabel}>{data.personalData.join(" · ")}</p>
    </header>
);

export default CVHeader;
