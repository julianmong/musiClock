import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BANNER_DELAY_MS, BANNER_REPEAT_MS } from "../constants/donations";
import "../styles/support.css";

/**
 * Invitación a donar. Aparece cada vez que se entra a la página (tras BANNER_DELAY_MS) y de nuevo
 * cada BANNER_REPEAT_MS mientras se siga en ella, en cualquier sección. No bloquea nada: se cierra con
 * "Ahora no" y no sale en la propia página /apoyar.
 */
const SupportBanner = () => {
	const [visible, setVisible] = useState(false);
	const { pathname } = useLocation();

	useEffect(() => {
		const first = setTimeout(() => setVisible(true), BANNER_DELAY_MS);
		const repeat = setInterval(() => setVisible(true), BANNER_REPEAT_MS);
		return () => {
			clearTimeout(first);
			clearInterval(repeat);
		};
	}, []);

	const dismiss = () => setVisible(false);

	if (!visible || pathname === "/apoyar") return null;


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
				<Link to="/apoyar" className="support-banner-cta" onClick={dismiss}>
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
