import { useState } from "react";
import { useT } from "../i18n/I18nProvider";
import { Link } from "react-router-dom";
import {
	SESSION_ABOUT,
	SESSION_AVAILABILITY,
	SESSION_METHOD,
	SESSION_BOOKING_URL,
	SESSION_BOOKING_URL_CO,
	SESSION_DURATION_MIN,
	SESSION_EMAIL,
	SESSION_EMBED_BOOKING,
	SESSION_PAYMENT_NOTE_CO,
	SESSION_PAYMENT_NOTE_INTL,
	SESSION_QR_SRC,
	SESSION_BREB_KEY,
	SESSION_WHATSAPP_URL,
	SESSION_POLICY,
	SESSION_PRICE_COP,
	SESSION_PRICE_USD,
	SESSION_STEPS,
	SESSION_TIMEZONE_LABEL,
	SESSION_TOPICS,
} from "../constants/sessions";
import "../styles/sessions.css";

function buildMailHref(t) {
	const subject = encodeURIComponent(t("Quiero agendar una sesión guiada de guitarra eléctrica"));
	const body = encodeURIComponent(
		t("Hola Julián, quiero agendar una sesión guiada.\n\nNombre:\nPaís:\nNivel (principiante / intermedio / avanzado):\nQué quiero trabajar:\nHorarios que me sirven:\n")
	);
	return `mailto:${SESSION_EMAIL}?subject=${subject}&body=${body}`;
}

/** Página /sesiones: sesiones guiadas pagas de guitarra eléctrica (agenda + pago). */
const REGIONS = {
	co: {
		label: "Estoy en Colombia",
		price: `${SESSION_PRICE_COP} COP`,
		url: SESSION_BOOKING_URL_CO,
		note: SESSION_PAYMENT_NOTE_CO,
	},
	intl: {
		label: "Otro país",
		price: `${SESSION_PRICE_USD} USD`,
		url: SESSION_BOOKING_URL,
		note: SESSION_PAYMENT_NOTE_INTL,
	},
};

const Sessions = () => {
	const t = useT();
	const MAIL_HREF = buildMailHref(t);
	const [region, setRegion] = useState("co");
	const current = REGIONS[region];
	const bookingUrl = current.url;
	const hasBooking = Boolean(bookingUrl);

	return (
		<main className="sessions-page">
			<header className="sessions-hero">
				<p className="sessions-kicker">{t("Sesiones guiadas · Guitarra eléctrica")}</p>
				<h1>{t("Lleva el reloj a tu guitarra")}</h1>
				<p className="sessions-lead">
					{t("Una clase individual en vivo para pasar de entender intervalos, escalas y acordes a tocarlos con seguridad en el mástil.")}
				</p>
				<div className="sessions-price" aria-label={t("Precio de la sesión")}>
					<span className="sessions-price-main">{SESSION_PRICE_USD} USD</span>
					<span className="sessions-price-alt">{t("o {price} COP", { price: SESSION_PRICE_COP })}</span>
					<span className="sessions-price-meta">{t("{n} min · por videollamada", { n: SESSION_DURATION_MIN })}</span>
				</div>
				<a className="sessions-cta" href="#agenda">
					{t("Agendar mi sesión ↓")}
				</a>
			</header>

			<section className="sessions-section">
				<h2>{t("Qué trabajamos")}</h2>
				<ul className="sessions-topics">
					{SESSION_TOPICS.map(topic => (
						<li key={topic}>{t(topic)}</li>
					))}
				</ul>
			</section>

			<section className="sessions-section">
				<h2>{t("Cómo funciona")}</h2>
				<ol className="sessions-steps">
					{SESSION_STEPS.map(step => (
						<li key={step.title}>
							<strong>{t(step.title)}</strong>
							<span>{t(step.text)}</span>
						</li>
					))}
				</ol>
			</section>

			<section className="sessions-section sessions-about">
				<h2>{t("Sobre mí")}</h2>
				{SESSION_ABOUT.map(paragraph => (
					<p key={paragraph}>{t(paragraph)}</p>
				))}
				<ul className="sessions-tags">
					{SESSION_METHOD.map(tag => (
						<li key={tag}>{t(tag)}</li>
					))}
				</ul>
			</section>

			<section className="sessions-section sessions-booking" id="agenda">
				<h2>{t("Agenda tu sesión")}</h2>
				<ul className="sessions-hours">
					{SESSION_AVAILABILITY.map(slot => (
						<li key={slot.days}>
							<strong>{t(slot.days)}</strong> {t(slot.hours)}
						</li>
					))}
				</ul>
				<div className="sessions-tabs" role="tablist" aria-label={t("Zona de pago")}>
					{Object.entries(REGIONS).map(([key, r]) => (
						<button
							key={key}
							type="button"
							role="tab"
							aria-selected={region === key}
							className={`sessions-tab${region === key ? " is-active" : ""}`}
							onClick={() => setRegion(key)}
						>
							<span>{t(r.label)}</span>
							<strong>{r.price}</strong>
						</button>
					))}
				</div>
				<p>
					{t.rich("Los horarios se muestran en {tz}. Elige el que te quede mejor: <b>{price}</b>.", { tz: t(SESSION_TIMEZONE_LABEL), price: current.price })}{" "}
					{t(current.note)}
				</p>

				{hasBooking ? (
					<>
						{SESSION_EMBED_BOOKING && (
							<iframe
								className="sessions-embed"
								key={region}
								src={bookingUrl}
								title={t("Agenda de sesiones guiadas")}
								loading="lazy"
							/>
						)}
						<a className="sessions-cta" href={bookingUrl} target="_blank" rel="noreferrer">
							{t("Abrir la agenda en una pestaña nueva")}
						</a>
					</>
				) : (
					<div className="sessions-soon">
						<p>
							{t("La agenda en línea se está terminando de configurar. Mientras tanto, escríbeme con tus horarios y te confirmo disponibilidad y forma de pago.")}
						</p>
						<a className="sessions-cta" href={MAIL_HREF}>
							{t("Escribir por correo")}
						</a>
					</div>
				)}

				{region === "co" && (
					<div className="sessions-qr-box">
						<img src={SESSION_QR_SRC} alt={t("Código QR de Nu para pagar la sesión")} />
						<p>
							{t.rich("Escanea con la app de <b>Nu</b> (o con la app de tu banco, si permite pagar con QR) y paga <b>{price} COP</b>. Cuando reserves, usa el mismo correo con el que pagas para que pueda identificar tu pago.", { price: SESSION_PRICE_COP })}
							<br />
							{t.rich("¿No puedes escanear? Paga a la llave Bre-B <b>{key}</b> desde la app de cualquier banco.", { key: SESSION_BREB_KEY })}
						</p>
						<div className="sessions-whatsapp">
							<p>{t("Después de pagar, envíame el comprobante por WhatsApp para confirmar tu sesión.")}</p>
							<a className="sessions-cta sessions-whatsapp-link" href={SESSION_WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
								{t("Escribir por WhatsApp")}
							</a>
						</div>
					</div>
				)}

				<p className="sessions-policy">{t(SESSION_POLICY)}</p>
			</section>

			<Link className="support-back" to="/learn">
				{t("← Volver a aprender")}
			</Link>
		</main>
	);
};

export default Sessions;
