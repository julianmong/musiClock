import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import en from "./en";

/**
 * Sistema de idiomas de Chromaclock (español / inglés), sin dependencias externas.
 *
 * El texto base de la aplicación está en español y funciona como "clave": t("Intervalos") devuelve
 * "Intervalos" en español y "Intervals" en inglés (traducciones en ./en.js). Si una frase no está en el
 * diccionario inglés se muestra en español, así nunca aparece una clave vacía.
 *
 *  - t("texto {n}", { n: 3 })  → sustituye {n}.
 *  - t.rich("texto <b>negrita</b>")  → devuelve nodos React; <b>…</b> se convierte en <strong>.
 */
const STORAGE_KEY = "chromaclock-lang";
export const LANGUAGES = ["es", "en"];

function detectLanguage() {
	try {
		const saved = window.localStorage.getItem(STORAGE_KEY);
		if (LANGUAGES.includes(saved)) return saved;
	} catch {
		/* sin almacenamiento: se usa el idioma del navegador */
	}
	const browser = (typeof navigator !== "undefined" && navigator.language) || "es";
	return browser.toLowerCase().startsWith("es") ? "es" : "en";
}

function fill(text, vars) {
	if (!vars) return text;
	return text.replace(/\{(\w+)\}/g, (match, name) => (vars[name] !== undefined ? String(vars[name]) : match));
}

/** Traduce `text` al idioma `lang` (para código que no puede usar el hook). */
export function translate(lang, text, vars) {
	if (typeof text !== "string") return text;
	const base = lang === "en" ? en[text] ?? text : text;
	return fill(base, vars);
}

function renderRich(text) {
	const parts = text.split(/(<b>.*?<\/b>)/g).filter(Boolean);
	return parts.map((part, index) =>
		part.startsWith("<b>") ? <strong key={index}>{part.slice(3, -4)}</strong> : <span key={index}>{part}</span>
	);
}

const I18nContext = createContext({ lang: "es", setLang: () => {}, t: (text, vars) => fill(text, vars) });

export const I18nProvider = ({ children }) => {
	const [lang, setLangState] = useState(detectLanguage);

	const setLang = useCallback(next => {
		if (!LANGUAGES.includes(next)) return;
		setLangState(next);
		try {
			window.localStorage.setItem(STORAGE_KEY, next);
		} catch {
			/* sin almacenamiento: el idioma solo dura la sesión */
		}
	}, []);

	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);

	const value = useMemo(() => {
		const t = (text, vars) => translate(lang, text, vars);
		t.rich = (text, vars) => renderRich(translate(lang, text, vars));
		return { lang, setLang, t };
	}, [lang, setLang]);

	return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

/** { lang, setLang, t } — `t.rich` acepta <b>negrita</b>. */
export const useI18n = () => useContext(I18nContext);
/** Atajo cuando solo se necesita `t`. */
export const useT = () => useContext(I18nContext).t;
