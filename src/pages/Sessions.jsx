import { useState } from "react";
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
	SESSION_POLICY,
	SESSION_PRICE_COP,
	SESSION_PRICE_USD,
	SESSION_STEPS,
	SESSION_TIMEZONE_LABEL,
	SESSION_TOPICS,
} from "../constants/sessions";
import "../styles/sessions.css";

const MAIL_SUBJECT = encodeURIComponent("Quiero agendar una sesión guiada de guitarra eléctrica");
const MAIL_BODY = encodeURIComponent(
	"Hola Julián, quiero agendar una sesión guiada.\n\nNombre:\nPaís:\nNivel (principiante / intermedio / avanzado):\nQué quiero trabajar:\nHorarios que me sirven:\n"
);
const MAIL_HREF = `mailto:${SESSION_EMAIL}?subject=${MAIL_SUBJECT}&body=${MAIL_BODY}`;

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
	const [region, setRegion] = useState("co");
	const current = REGIONS[region];
	const bookingUrl = current.url;
	const hasBooking = Boolean(bookingUrl);

	return (
		<main className="sessions-page">
			<header className="sessions-hero">
				<p className="sessions-kicker">Sesiones guiadas · Guitarra eléctrica</p>
				<h1>Lleva el reloj a tu guitarra</h1>
				<p className="sessions-lead">
					Una clase individual en vivo para pasar de entender intervalos, escalas y acordes a tocarlos con
					seguridad en el mástil.
				</p>
				<div className="sessions-price" aria-label="Precio de la sesión">
					<span className="sessions-price-main">{SESSION_PRICE_USD} USD</span>
					<span className="sessions-price-alt">o {SESSION_PRICE_COP} COP</span>
					<span className="sessions-price-meta">{SESSION_DURATION_MIN} min · por videollamada</span>
				</div>
				<a className="sessions-cta" href="#agenda">
					Agendar mi sesión ↓
				</a>
			</header>

			<section className="sessions-section">
				<h2>Qué trabajamos</h2>
				<ul className="sessions-topics">
					{SESSION_TOPICS.map(topic => (
						<li key={topic}>{topic}</li>
					))}
				</ul>
			</section>

			<section className="sessions-section">
				<h2>Cómo funciona</h2>
				<ol className="sessions-steps">
					{SESSION_STEPS.map(step => (
						<li key={step.title}>
							<strong>{step.title}</strong>
							<span>{step.text}</span>
						</li>
					))}
				</ol>
			</section>

			<section className="sessions-section sessions-about">
				<h2>Sobre mí</h2>
				{SESSION_ABOUT.map(paragraph => (
					<p key={paragraph}>{paragraph}</p>
				))}
				<ul className="sessions-tags">
					{SESSION_METHOD.map(tag => (
						<li key={tag}>{tag}</li>
					))}
				</ul>
			</section>

			<section className="sessions-section sessions-booking" id="agenda">
				<h2>Agenda tu sesión</h2>
				<ul className="sessions-hours">
					{SESSION_AVAILABILITY.map(slot => (
						<li key={slot.days}>
							<strong>{slot.days}</strong> {slot.hours}
						</li>
					))}
				</ul>
				<div className="sessions-tabs" role="tablist" aria-label="Zona de pago">
					{Object.entries(REGIONS).map(([key, r]) => (
						<button
							key={key}
							type="button"
							role="tab"
							aria-selected={region === key}
							className={`sessions-tab${region === key ? " is-active" : ""}`}
							onClick={() => setRegion(key)}
						>
							<span>{r.label}</span>
							<strong>{r.price}</strong>
						</button>
					))}
				</div>
				<p>
					Los horarios se muestran en {SESSION_TIMEZONE_LABEL}. Elige el que te quede mejor: <strong>{current.price}</strong>.{" "}
					{current.note}
				</p>

				{hasBooking ? (
					<>
						{SESSION_EMBED_BOOKING && (
							<iframe
								className="sessions-embed"
								key={region}
								src={bookingUrl}
								title="Agenda de sesiones guiadas"
								loading="lazy"
							/>
						)}
						<a className="sessions-cta" href={bookingUrl} target="_blank" rel="noreferrer">
							Abrir la agenda en una pestaña nueva
						</a>
					</>
				) : (
					<div className="sessions-soon">
						<p>
							La agenda en línea se está terminando de configurar. Mientras tanto, escríbeme con tus horarios
							y te confirmo disponibilidad y forma de pago.
						</p>
						<a className="sessions-cta" href={MAIL_HREF}>
							Escribir por correo
						</a>
					</div>
				)}

				{region === "co" && (
					<div className="sessions-qr-box">
						<img src={SESSION_QR_SRC} alt="Código QR de Nequi y Bre-B para pagar la sesión" />
						<p>
							Escanea con <strong>Nequi</strong> (o con tu banco si ya usa <strong>Bre-B</strong>) y paga{" "}
							<strong>{SESSION_PRICE_COP} COP</strong>. Cuando reserves, usa el mismo correo con el que pagas
							para que pueda identificar tu pago.
						</p>
					</div>
				)}

				<p className="sessions-policy">{SESSION_POLICY}</p>
			</section>

			<Link className="support-back" to="/learn">
				← Volver a aprender
			</Link>
		</main>
	);
};

export default Sessions;
