import { Globe } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { LANGUAGES } from "../i18n/translations";
import "./LanguageSwitcher.css";

export default function LanguageSwitcher() {
  const { lang, changeLang } = useLanguage();

  return (
    <label className="lang-switcher" title="Language">
      <Globe size={16} />
      <select
        value={lang}
        onChange={(e) => changeLang(e.target.value)}
        aria-label="Language"
      >
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
