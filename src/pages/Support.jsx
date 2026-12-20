import { Link } from "react-router-dom";
import { INTERNATIONAL_DONATION_LABEL, INTERNATIONAL_DONATION_URL } from "../constants/donations";
import "../styles/support.css";
import { useT } from "../i18n/I18nProvider";

/** Página /apoyar: por qué Chromaclock es gratis y cómo donar. */
const Support = () => {
	const t = useT();
	return (
		<main className="support-page">
			<h1>{t("Apoya Chromaclock")}</h1>
			<p className="support-lead">
				{t("Chromaclock es una herramienta gratuita para aprender intervalos, acordes y escalas. La idea es que cualquier persona que la necesite pueda usarla sin restricciones, sin anuncios y sin cuenta.")}
			</p>
			<p>
				{t("Si te ha servido, una donación (del monto que quieras) ayuda a mantener el sitio en línea y a seguir creando secciones nuevas. Y si no puedes donar, compartirlo con alguien que esté aprendiendo música también es una gran ayuda.")}
			</p>

			<div className="support-options">
				<section className="support-card">
					<h2>{t("Desde Colombia")}</h2>
					<img className="support-qr" src="/nequi-qr.png" alt={t("Código QR de Nequi y Bre-B para donar a Brayan Monroy")} />
					<p>
						{t.rich("Escanea el código con <b>Nequi</b> o con la app de tu banco si ya usa <b>Bre-B</b>, y escribe el valor que quieras donar.")}
					</p>
				</section>

				{INTERNATIONAL_DONATION_URL && (
					<section className="support-card">
						<h2>{t("Desde otros países")}</h2>
						<p>{t("Puedes donar con tarjeta o PayPal desde cualquier lugar del mundo.")}</p>
						<a className="support-cta" href={INTERNATIONAL_DONATION_URL} target="_blank" rel="noreferrer">
							{t(INTERNATIONAL_DONATION_LABEL)}
						</a>
					</section>
				)}
			</div>

			<p className="support-thanks">{t("¡Gracias por ayudar a que la música sea más fácil de entender!")}</p>
			<Link className="support-back" to="/learn">
				{t("← Volver a aprender")}
			</Link>
		</main>
	);
};

export default Support;
