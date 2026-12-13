import { Link } from "react-router-dom";
import { INTERNATIONAL_DONATION_LABEL, INTERNATIONAL_DONATION_URL } from "../constants/donations";
import "../styles/support.css";

/** Página /apoyar: por qué Chromaclock es gratis y cómo donar. */
const Support = () => {
	return (
		<main className="support-page">
			<h1>Apoya Chromaclock</h1>
			<p className="support-lead">
				Chromaclock es una herramienta gratuita para aprender intervalos, acordes y escalas. La idea es que cualquier
				persona que la necesite pueda usarla sin restricciones, sin anuncios y sin cuenta.
			</p>
			<p>
				Si te ha servido, una donación (del monto que quieras) ayuda a mantener el sitio en línea y a seguir creando
				secciones nuevas. Y si no puedes donar, compartirlo con alguien que esté aprendiendo música también es una
				gran ayuda.
			</p>

			<div className="support-options">
				<section className="support-card">
					<h2>Desde Colombia</h2>
					<img className="support-qr" src="/nequi-qr.png" alt="Código QR de Nequi y Bre-B para donar a Brayan Monroy" />
					<p>
						Escanea el código con <strong>Nequi</strong> o con la app de tu banco si ya usa <strong>Bre-B</strong>, y
						escribe el valor que quieras donar.
					</p>
				</section>

				{INTERNATIONAL_DONATION_URL && (
					<section className="support-card">
						<h2>Desde otros países</h2>
						<p>Puedes donar con tarjeta o PayPal desde cualquier lugar del mundo.</p>
						<a className="support-cta" href={INTERNATIONAL_DONATION_URL} target="_blank" rel="noreferrer">
							{INTERNATIONAL_DONATION_LABEL}
						</a>
					</section>
				)}
			</div>

			<p className="support-thanks">¡Gracias por ayudar a que la música sea más fácil de entender!</p>
			<Link className="support-back" to="/learn">
				← Volver a aprender
			</Link>
		</main>
	);
};

export default Support;
