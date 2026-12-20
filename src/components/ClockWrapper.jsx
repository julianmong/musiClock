import { useEffect, useRef, useState } from "react";
import logo from "../assets/chromaclock.png";
import "../App.css";
import { useT } from "../i18n/I18nProvider";

/**
 * Panel de la herramienta (el reloj cromático).
 *
 * - Escritorio (>= 960px): queda fijo (sticky) a un costado de la página,
 *   siempre visible, sin tapar el contenido.
 * - Móvil/tablet: se muestra como un cajón inferior que el usuario abre y
 *   cierra con un interruptor (switch) cuya perilla es el logo de Chromaclock.
 */
const SWIPE_CLOSE_DISTANCE = 90; // px que hay que arrastrar hacia abajo para cerrar el cajón
const DRAWER_MEDIA = "(max-width: 959.98px)";

const ClockWrapper = ({ children, openSignal = 0 }) => {
	const t = useT();
	const [isOpen, setIsOpen] = useState(false);
	const panelRef = useRef(null);
	const scrollRef = useRef(null);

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

	// Móvil y tablet: si el contenido ya está en el tope del desplazamiento, arrastrar el cajón hacia
	// abajo lo cierra (el cajón sigue al dedo y, si no se arrastra lo suficiente, vuelve a su sitio).
	useEffect(() => {
		const scroller = scrollRef.current;
		const panel = panelRef.current;
		if (!isOpen || !scroller || !panel) return undefined;

		let startY = null;
		let dragging = false;
		let distance = 0;

		const reset = (transition, transform) => {
			panel.style.transition = transition;
			panel.style.transform = transform;
		};
		const clearInline = () => {
			panel.style.transition = "";
			panel.style.transform = "";
		};

		const onStart = event => {
			if (!window.matchMedia(DRAWER_MEDIA).matches || event.touches.length !== 1) return;
			startY = event.touches[0].clientY;
			dragging = false;
			distance = 0;
		};
		const onMove = event => {
			if (startY === null) return;
			const y = event.touches[0].clientY;
			// Mientras el contenido aún pueda subir, el gesto es un desplazamiento normal
			if (scroller.scrollTop > 0) {
				startY = y;
				return;
			}
			distance = y - startY;
			if (distance <= 0) {
				if (dragging) reset("none", "translateY(0)");
				dragging = false;
				return;
			}
			dragging = true;
			if (event.cancelable) event.preventDefault();
			reset("none", `translateY(${distance}px)`);
		};
		const onEnd = () => {
			if (startY === null) return;
			const shouldClose = dragging && distance > SWIPE_CLOSE_DISTANCE;
			startY = null;
			if (!dragging) return;
			dragging = false;
			if (shouldClose) {
				reset("transform 0.3s ease", "translateY(110%)");
				setIsOpen(false);
			} else {
				reset("transform 0.25s ease", "translateY(0)");
			}
			window.setTimeout(clearInline, 320);
		};

		scroller.addEventListener("touchstart", onStart, { passive: true });
		scroller.addEventListener("touchmove", onMove, { passive: false });
		scroller.addEventListener("touchend", onEnd);
		scroller.addEventListener("touchcancel", onEnd);
		return () => {
			scroller.removeEventListener("touchstart", onStart);
			scroller.removeEventListener("touchmove", onMove);
			scroller.removeEventListener("touchend", onEnd);
			scroller.removeEventListener("touchcancel", onEnd);
			clearInline();
		};
	}, [isOpen]);

	return (
		<>
			<button
				type="button"
				role="switch"
				aria-checked={isOpen}
				aria-label={isOpen ? t("Ocultar el reloj cromático") : t("Mostrar el reloj cromático")}
				className="tool-toggle"
				onClick={() => setIsOpen(open => !open)}
			>
				<span className="tool-toggle-track">
					<img className="tool-toggle-knob" src={logo} alt="" />
				</span>
				<span>{t("Reloj")}</span>
			</button>
			{isOpen && <div className="tool-backdrop" onClick={() => setIsOpen(false)} />}
			<aside ref={panelRef} className={`tool-panel${isOpen ? " is-open" : ""}`} aria-label={t("Reloj cromático")}>
				{/* El desplazamiento va en un contenedor interior: así la cinta del selector puede sobresalir
				    por el borde superior del cajón sin recortarse. */}
				<div ref={scrollRef} className="tool-panel-scroll">
					{children}
				</div>
			</aside>
		</>
	);
};
export default ClockWrapper;
