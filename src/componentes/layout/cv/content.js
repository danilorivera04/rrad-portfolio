// Los dos formatos comparten el orden, los textos y los enlaces.
export function resumeSections(data) {
    const { sections, education, experiences, training, profileSummary, projects,
        certifications, technicalSkills, languages, softSkills, interests } = data;
    const job = ({ company, role, date, description, tags }) => ({
        title: company, subtitle: role, date, description, details: tags?.join(", "),
    });
    return [
        { label: sections.profile, items: profileSummary.split("\n\n").map(text => ({ text: text.trim() })) },
        { label: sections.experience, items: experiences.map(job) },
        { label: sections.training, items: training.map(job) },
        { label: sections.education, items: [
            { title: education.school, subtitle: education.degree, date: education.year },
        ] },
        { label: sections.languages, items: languages.map(lang => ({
            prefix: lang.name, text: lang.level, href: lang.certificateUrl, hint: lang.certificateLabel,
        })) },
        { label: sections.projects, newPage: true, items: projects.map(project => ({
            title: project.name, description: project.description, details: project.technologies.join(", "),
        })) },
        { label: sections.certifications, items: certifications.map(cert => ({ prefix: cert.issuer, text: cert.name })) },
        { label: sections.technicalSkills, items: technicalSkills.map(skill => ({ prefix: skill.label, text: skill.skills })) },
        { label: sections.softSkills, items: [{ list: true, text: softSkills.join(", ") }] },
        { label: sections.interests, items: [{ list: true, text: interests.join(", ") }] },
    ];
}

export function cvFilename(language, isDarkMode) {
    const locale = language === "es" ? "ES" : "EN";
    return `Angel_Rivera_CV_${locale}${isDarkMode ? "_Dark" : ""}.pdf`;
}
