import { useEffect, useState } from "react";
import logo from "../assets/chromaclock.png";
import "../App.css";

/**
 * Panel de la herramienta (el reloj cromático).
 *
 * - Escritorio (>= 960px): queda fijo (sticky) a un costado de la página,
 *   siempre visible, sin tapar el contenido.
 * - Móvil/tablet: se muestra como un cajón inferior que el usuario abre y
 *   cierra con un interruptor (switch) cuya perilla es el logo de Chromaclock.
 */
const ClockWrapper = ({ children, openSignal = 0 }) => {
	const [isOpen, setIsOpen] = useState(false);

	// Cada vez que cambia `openSignal` (p. ej. al elegir una tarjeta) se abre el panel.
	useEffect(() => {
		if (openSignal > 0) setIsOpen(true);
	}, [openSignal]);

	useEffect(() => {
		if (!isOpen) return;
		const closeOnEscape = event => event.key === "Escape" && setIsOpen(false);
		window.addEventListener("keydown", closeOnEscape);
		return () => window.removeEventListener("keydown", closeOnEscape);
	}, [isOpen]);

	return (
		<>
			<button
				type="button"
				role="switch"
				aria-checked={isOpen}
				aria-label={isOpen ? "Ocultar el reloj cromático" : "Mostrar el reloj cromático"}
				className="tool-toggle"
				onClick={() => setIsOpen(open => !open)}
			>
				<span className="tool-toggle-track">
					<img className="tool-toggle-knob" src={logo} alt="" />
				</span>
				<span>Reloj</span>
			</button>
			{isOpen && <div className="tool-backdrop" onClick={() => setIsOpen(false)} />}
			<aside className={`tool-panel${isOpen ? " is-open" : ""}`} aria-label="Reloj cromático">
				{/* El desplazamiento va en un contenedor interior: así la cinta del selector puede sobresalir
				    por el borde superior del cajón sin recortarse. */}
				<div className="tool-panel-scroll">{children}</div>
			</aside>
		</>
	);
};
export default ClockWrapper;
