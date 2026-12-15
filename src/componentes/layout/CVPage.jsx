import { useEffect, useState } from "react";
import CVToolbar from "./cv/CVToolbar";
import CVHeader from "./cv/CVHeader";
import { CVSection } from "./cv/CVSections";
import { resumeSections } from "./cv/content";
import { getTranslation } from "../data/cv.translations";
import "./CVPage.css";

// Vista dedicada del CV con tema independiente y exportacion a PDF.
const CVPage = () => {
    // Arranca con el mismo booleano de tema que usa la pagina principal.
    const [isDarkMode, setIsDarkMode] = useState(() => {
        return JSON.parse(localStorage.getItem("dark-mode") || "false");
    });

    // Estado para el idioma del CV
    const [language, setLanguage] = useState(() => {
        const savedLanguage = localStorage.getItem("cv-language");
        if (savedLanguage) return savedLanguage;

        return navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
    });

    // Obtener traducciones según el idioma seleccionado
    const translation = getTranslation(language);
    const sections = resumeSections(translation);

    // Persiste la preferencia de tema en el mismo key compartido por el home.
    useEffect(() => {
        localStorage.setItem("dark-mode", JSON.stringify(isDarkMode));
    }, [isDarkMode]);

    // Persiste la preferencia de idioma
    useEffect(() => {
        localStorage.setItem("cv-language", language);
    }, [language]);

    return (
        <div lang={language} className="cv-view"
            data-theme={isDarkMode ? "dark" : "light"}
        >
            <CVToolbar
                isDarkMode={isDarkMode}
                onToggleDarkMode={setIsDarkMode}
                language={language}
                onLanguageChange={setLanguage}
            />

            <main id="cv-page">
                <CVHeader data={translation} />
                {sections.map(section => <CVSection key={section.label} {...section} />)}
            </main>
        </div>
    );
};

export default CVPage;
