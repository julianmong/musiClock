import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BANNER_DELAY_MS, BANNER_SNOOZE_DAYS, BANNER_STORAGE_KEY } from "../constants/donations";
import "../styles/support.css";

const DAY_MS = 24 * 60 * 60 * 1000;

/** ¿Se cerró el aviso hace menos de BANNER_SNOOZE_DAYS días? (el almacenamiento puede fallar) */
const isSnoozed = () => {
	try {
		const closedAt = Number(localStorage.getItem(BANNER_STORAGE_KEY));
		return closedAt > 0 && Date.now() - closedAt < BANNER_SNOOZE_DAYS * DAY_MS;
	} catch {
		return false;
	}
};

const snooze = () => {
	try {
		localStorage.setItem(BANNER_STORAGE_KEY, String(Date.now()));
	} catch {
		/* sin almacenamiento: el aviso volverá en la próxima visita */
	}
};

/**
 * Invitación a donar: aparece en la página principal tras unos segundos, sin bloquear nada.
 * Se puede cerrar ("Ahora no") y no vuelve a salir durante BANNER_SNOOZE_DAYS días.
 */
const SupportBanner = () => {
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		if (isSnoozed()) return;
		const timer = setTimeout(() => setVisible(true), BANNER_DELAY_MS);
		return () => clearTimeout(timer);
	}, []);

	const dismiss = () => {
		snooze();
		setVisible(false);
	};

	if (!visible) return null;

	return (
		<aside className="support-banner" role="region" aria-label="Apoya Chromaclock">
			<button type="button" className="support-banner-close" onClick={dismiss} aria-label="Cerrar aviso">
				×
			</button>
			<p className="support-banner-title">♥ Chromaclock es gratis y quiere seguir siéndolo</p>
			<p className="support-banner-text">
				Si te sirve para aprender o enseñar música, una donación ayuda a mantenerlo abierto para todas las personas
				que lo necesiten.
			</p>
			<div className="support-banner-actions">
				<Link to="/apoyar" className="support-banner-cta" onClick={snooze}>
					Quiero apoyar
				</Link>
				<button type="button" className="support-banner-later" onClick={dismiss}>
					Ahora no
				</button>
			</div>
		</aside>
	);
};

export default SupportBanner;
