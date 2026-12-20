import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BANNER_DELAY_MS, BANNER_REPEAT_MS } from "../constants/donations";
import "../styles/support.css";
import { useT } from "../i18n/I18nProvider";

/**
 * Invitación a donar. Aparece cada vez que se entra a la página (tras BANNER_DELAY_MS) y de nuevo
 * cada BANNER_REPEAT_MS mientras se siga en ella, en cualquier sección. Oscurece la página con un fondo
 * negro translúcido para que se note; solo se cierra con "Ahora no" o con la ×: tocar la página o
 * pulsar Escape no lo cierra.
 * No sale en la propia página /apoyar.
 */
const SupportBanner = () => {
	const t = useT();
	const [visible, setVisible] = useState(false);
	const { pathname } = useLocation();
	const ctaRef = useRef(null);

	useEffect(() => {
		const first = setTimeout(() => setVisible(true), BANNER_DELAY_MS);
		const repeat = setInterval(() => setVisible(true), BANNER_REPEAT_MS);
		return () => {
			clearTimeout(first);
			clearInterval(repeat);
		};
	}, []);

	const dismiss = () => setVisible(false);
	const isShown = visible && pathname !== "/apoyar";

	// Al abrirse, el foco pasa al botón principal.
	useEffect(() => {
		if (isShown) ctaRef.current?.focus();
	}, [isShown]);

	if (!isShown) return null;

	return (
		<div className="support-overlay">
		<aside
			className="support-banner"
			role="dialog"
			aria-modal="true"
			aria-label={t("Apoya Chromaclock")}
		>
			<button type="button" className="support-banner-close" onClick={dismiss} aria-label={t("Cerrar aviso")}>
				×
			</button>
			<p className="support-banner-title">{t("♥ Chromaclock es gratis y quiere seguir siéndolo")}</p>
			<p className="support-banner-text">
				{t("Si te sirve para aprender o enseñar música, una donación ayuda a mantenerlo abierto para todas las personas que lo necesiten.")}
			</p>
			<div className="support-banner-actions">
				<Link to="/apoyar" className="support-banner-cta" onClick={dismiss} ref={ctaRef}>
					{t("Quiero apoyar")}
				</Link>
				<button type="button" className="support-banner-later" onClick={dismiss}>
					{t("Ahora no")}
				</button>
			</div>
		</aside>
		</div>
	);
};

export default SupportBanner;
