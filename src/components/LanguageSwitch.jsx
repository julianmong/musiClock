import { useI18n } from "../i18n/I18nProvider";

/** Selector de idioma de la barra superior (esquina izquierda): ES | EN. */
const LanguageSwitch = () => {
	const { lang, setLang, t } = useI18n();
	return (
		<div className="lang-switch" role="group" aria-label={t("Idioma")}>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="lang-switch-icon">
				<circle cx="12" cy="12" r="9" />
				<path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3Z" />
			</svg>
			{["es", "en"].map(code => (
				<button
					key={code}
					type="button"
					className={`lang-option${lang === code ? " is-active" : ""}`}
					aria-pressed={lang === code}
					lang={code}
					title={code === "es" ? "Español" : "English"}
					onClick={() => setLang(code)}
				>
					{code.toUpperCase()}
				</button>
			))}
		</div>
	);
};

export default LanguageSwitch;
