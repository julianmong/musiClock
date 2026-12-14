import { useId } from "react";
import { buildFlowModel } from "../utils/flowFunctions";

// Colores de la paleta (index.css): mostaza, naranja, verde azulado y crema.
const MUSTARD = "#e8b230";
const ORANGE = "#e07a3a";
const TEAL = "#2f8f87";
const CREAM = "#fbf3dd";
const DEEP_TEAL = "#1d6a64";
const NAVY = "#27355c";

/**
 * Paletas de la animación:
 *  - "default": mostaza/naranja/verde azulado/crema, para el resto de la app.
 *  - "pastel": crema, salvia y durazno apagados, para la sección Relación Escala-Acorde: un
 *    fondo suave que no compite con los colores de los acordes que se dibujan encima.
 */
const PALETTES = {
	default: {
		tint: ORANGE,
		tintOpacity: 0.55,
		tintValues: [ORANGE, TEAL, NAVY, TEAL, ORANGE],
		tintDuration: "12s",
		warm: [CREAM, CREAM, CREAM],
		warmOpacity: [1, 0.55, 0],
		cool: [DEEP_TEAL, TEAL, TEAL],
		coolOpacity: [0.95, 0.6, 0],
		pulse: CREAM,
	},
	pastel: {
		tint: "#efe3c4",
		tintOpacity: 1,
		tintValues: ["#efe3c4", "#e2e9d8", "#ecd9c6", "#e2e9d8", "#efe3c4"],
		tintDuration: "14s",
		warm: ["#fff8e6", "#fbf0d2", "#fbf0d2"],
		warmOpacity: [0.95, 0.5, 0],
		cool: ["#c9dfd9", "#d8e6df", "#d8e6df"],
		coolOpacity: [0.85, 0.5, 0],
		pulse: "#fffaf0",
	},
};

/**
 * Contenido SVG de la animación (sin <svg> propio, para poder usarlo dentro
 * del SVG de los intervalos). Dibuja en un sistema de 0 a 100:
 *  - un tinte de fondo que cambia lentamente de color,
 *  - dos destellos suaves que recorren la figura pasando por cada punto,
 *  - un latido de luz en cada punto cuando el destello llega a él.
 */
export function FlowShapes({ points, path, inset = 0, id, palette = "default" }) {
	if (!points || points.length < 2) return null;
	const colors = PALETTES[palette] ?? PALETTES.default;

	const { motionPath, duration, points: stops } = buildFlowModel(points, { path, inset });
	const dur = `${duration.toFixed(2)}s`;
	// Clave para reiniciar la animación cuando cambian los puntos.
	const key = stops.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("|");

	return (
		<g key={key} className="flow-shapes">
			<defs>
				<radialGradient id={`${id}-warm`}>
					<stop offset="0%" stopColor={colors.warm[0]} stopOpacity={colors.warmOpacity[0]} />
					<stop offset="50%" stopColor={colors.warm[1]} stopOpacity={colors.warmOpacity[1]} />
					<stop offset="100%" stopColor={colors.warm[2]} stopOpacity={colors.warmOpacity[2]} />
				</radialGradient>
				<radialGradient id={`${id}-cool`}>
					<stop offset="0%" stopColor={colors.cool[0]} stopOpacity={colors.coolOpacity[0]} />
					<stop offset="50%" stopColor={colors.cool[1]} stopOpacity={colors.coolOpacity[1]} />
					<stop offset="100%" stopColor={colors.cool[2]} stopOpacity={colors.coolOpacity[2]} />
				</radialGradient>
				<radialGradient id={`${id}-pulse`}>
					<stop offset="0%" stopColor={colors.pulse} stopOpacity="0.9" />
					<stop offset="100%" stopColor={colors.pulse} stopOpacity="0" />
				</radialGradient>
			</defs>

			<rect x="-10" y="-10" width="120" height="120" fill={colors.tint} opacity={colors.tintOpacity}>
				<animate
					attributeName="fill"
					values={colors.tintValues.join(";")}
					dur={colors.tintDuration}
					repeatCount="indefinite"
				/>
			</rect>

			<circle r="28" fill={`url(#${id}-warm)`}>
				<animateMotion dur={dur} repeatCount="indefinite" path={motionPath} />
				<animate attributeName="r" values="22;34;22" dur="3.8s" repeatCount="indefinite" />
			</circle>
			<circle r="24" fill={`url(#${id}-cool)`}>
				<animateMotion dur={dur} begin={`-${(duration / 2).toFixed(2)}s`} repeatCount="indefinite" path={motionPath} />
				<animate attributeName="r" values="30;20;30" dur="4.6s" repeatCount="indefinite" />
			</circle>

			{stops.map((stop, i) => (
				<circle key={i} cx={stop.x} cy={stop.y} r="0" fill={`url(#${id}-pulse)`}>
					<animate
						attributeName="r"
						values="0;15;0;0"
						keyTimes="0;0.06;0.16;1"
						dur={dur}
						begin={`${(stop.arrival - duration * 0.04).toFixed(2)}s`}
						repeatCount="indefinite"
					/>
				</circle>
			))}
		</g>
	);
}

/**
 * Capa para las figuras HTML (clip-path): se coloca como hijo de la figura,
 * que ya recorta su contenido con la forma del polígono. Los puntos llegan en
 * coordenadas del reloj completo ([x, y] de 0 a 100); la figura ocupa el 95%
 * del reloj, de ahí el inset de 2.5.
 */
const FlowLayer = ({ points, inset = 2.5, palette = "default" }) => {
	const id = useId().replace(/:/g, "");
	if (!points || points.length < 2) return null;
	return (
		<svg className="flow-layer" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			<FlowShapes points={points} inset={inset} id={id} palette={palette} />
		</svg>
	);
};

export default FlowLayer;
