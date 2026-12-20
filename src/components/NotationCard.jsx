import { useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { getNoteColor } from "../utils/noteColors";
import { NOTATION, ACCIDENTALS } from "../constants/notation";
import "../styles/notationCard.css";
import { useT } from "../i18n/I18nProvider";

/**
 * Cifrado americano (A = La ... G = Sol) plegado en un botón con una corchea y la letra "C" que
 * despliega la tarjeta al tocarlo.
 *
 *  - variant "corner": va dentro de la herramienta, en la esquina superior izquierda de su
 *    rectángulo. Solo se ve en escritorio (>= 960px), donde el reloj no se oculta.
 *  - variant "fixed" (por defecto): botón fijo abajo a la izquierda de la pantalla. Se usa en móvil y
 *    tablet y, en escritorio, solo en páginas sin rectángulo de reloj (p. ej. Apoyar). No aparece en
 *    el menú de aprendizaje.
 */
const NotationCard = ({ variant = "fixed" }) => {
	const t = useT();
	const [open, setOpen] = useState(false);
	const bodyId = useId();
	const toggleRef = useRef(null);

	// Con la tarjeta abierta, un click en cualquier parte de la pantalla (o Escape) la cierra.
	// El click sobre el propio botón se deja al botón, que ya alterna abrir/cerrar.
	useEffect(() => {
		if (!open) return undefined;
		const close = event => {
			if (event.type === "click" && toggleRef.current?.contains(event.target)) return;
			setOpen(false);
		};
		const closeOnEscape = event => event.key === "Escape" && setOpen(false);
		document.addEventListener("click", close);
		document.addEventListener("keydown", closeOnEscape);
		return () => {
			document.removeEventListener("click", close);
			document.removeEventListener("keydown", closeOnEscape);
		};
	}, [open]);
	const { pathname } = useLocation();
	const path = pathname.replace(/\/+$/, "") || "/";

	if (variant === "fixed" && path === "/learn") return null;
	const hasCorner = path === "/" || path.startsWith("/learn/");

	const className = ["notation-card", variant === "corner" ? "is-corner" : "is-fixed", variant === "fixed" && hasCorner ? "has-corner" : "", open ? "is-open" : ""]
		.filter(Boolean)
		.join(" ");

	return (
		<aside className={className} aria-label={t("Cifrado americano")}>
			<div className="notation-body" id={bodyId}>
				<p className="notation-title">{t("Cifrado americano")}</p>
				<ul className="notation-list">
					{NOTATION.map(([letter, name]) => (
						<li key={letter} style={{ "--note-color": getNoteColor(letter) }}>
							<span className="notation-letter">{letter}</span>
							<span className="notation-name">{t(name)}</span>
						</li>
					))}
				</ul>
				<ul className="notation-accidentals">
					{ACCIDENTALS.map(([symbol, name, effect]) => (
						<li key={name}>
							<span className="notation-symbol" aria-hidden="true">
								{symbol}
							</span>
							<span>
								<strong>{t(name)}</strong> · {t(effect)}
							</span>
						</li>
					))}
				</ul>
			</div>
			<button
				ref={toggleRef}
				type="button"
				className="notation-toggle"
				aria-expanded={open}
				aria-controls={bodyId}
				aria-label={open ? t("Ocultar el cifrado americano") : t("Mostrar el cifrado americano")}
				onClick={() => setOpen(previous => !previous)}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<ellipse cx="8" cy="18" rx="4.3" ry="3.1" transform="rotate(-20 8 18)" />
					<path d="M11.9 17.2V4.2" />
					<path d="M11.9 4.2C14.4 6.2 18.2 7.4 17.6 12.4C16.9 9.8 14.6 8.8 11.9 8.6Z" />
				</svg>
				<span>C</span>
			</button>
		</aside>
	);
};

export default NotationCard;
