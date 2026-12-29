import { createContext, useContext, useEffect, useState } from "react";
import { translations, DEFAULT_LANG } from "../i18n/translations";

const LanguageContext = createContext(null);

function getByPath(obj, path) {
  return path
    .split(".")
    .reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem("lang");
    return translations[saved] ? saved : DEFAULT_LANG;
  });

  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  function t(path, vars) {
    let value = getByPath(translations[lang], path);

    if (value === undefined) {
      value = getByPath(translations[DEFAULT_LANG], path);
    }

    if (value === undefined) return path;

    if (typeof value === "string" && vars) {
      return value.replace(/\{(\w+)\}/g, (_, key) =>
        vars[key] === undefined ? "" : String(vars[key])
      );
    }

    return value;
  }

  return (
    <LanguageContext.Provider value={{ lang, changeLang: setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage უნდა გამოიყენო <LanguageProvider>-ის შიგნით");
  }

  return context;
}
