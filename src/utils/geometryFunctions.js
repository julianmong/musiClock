/**
 * Geometría paramétrica del reloj cromático.
 *
 * El reloj original (Clock.jsx + clock.css) posicionaba sus 12 puntos con
 * porcentajes fijos ajustados a mano en CSS. Esta utilidad genera esas
 * mismas posiciones -y las de un polígono o curva dinámicos- por
 * trigonometría, para cualquier número de puntos (12 para notas, 4/6/12
 * para compases, etc.)
 *
 * Convención base: index 0 se ubica en las 12 (arriba) y los índices
 * avanzan en el sentido de las manecillas del reloj. `offsetDegrees`
 * permite rotar ese punto de partida (p.ej. -60° deja el index 0 a las
 * "10", que es como está construido visualmente el resto de la app).
 */

const CENTER_PERCENT = 50;
const RADIUS_PERCENT = 50;

/** Offset usado en toda la app para que la nota raíz (index 0) quede a
 * las "10" en vez de a las "12", igual que el reloj original hecho a mano. */
export const ROOT_OFFSET_DEGREES = -60;

/**
 * Calcula la posición {top, left} en porcentaje para un punto `index`
 * dentro de un círculo de `total` puntos distribuidos uniformemente.
 * Pensado para elementos con `transform: translate(-50%, -50%)`, de modo
 * que top/left representen el CENTRO del punto.
 */
export function getPointPosition(index, total, offsetDegrees = 0) {
	const offsetRadians = (offsetDegrees * Math.PI) / 180;
	const angle = (index / total) * 2 * Math.PI - Math.PI / 2 + offsetRadians;
	const top = CENTER_PERCENT + RADIUS_PERCENT * Math.sin(angle);
	const left = CENTER_PERCENT + RADIUS_PERCENT * Math.cos(angle);
	return { top: `${top}%`, left: `${left}%` };
}

/**
 * Construye el string para `clip-path: polygon(...)` uniendo, en el orden
 * dado, las posiciones de los índices seleccionados sobre un círculo de
 * `total` puntos. Con menos de 2 puntos no hay figura que dibujar.
 */
export function buildPolygonFromIndices(indices, total, offsetDegrees = 0) {
	if (!indices || indices.length < 2) {
		return "polygon(0% 0%, 0% 0%)";
	}
	const coords = indices.map(index => {
		const { top, left } = getPointPosition(index, total, offsetDegrees);
		return `${left} ${top}`;
	});
	return `polygon(${coords.join(", ")})`;
}

/**
 * Construye un path SVG en forma de "pétalo" (una especie de vesica
 * piscis) entre dos puntos del círculo: dos curvas Bézier cuadráticas que
 * comparten los mismos extremos pero se curvan en direcciones opuestas,
 * perpendiculares a la línea que uniría ambos puntos. `bowRatio` controla
 * qué tan abombado se ve el pétalo respecto a la distancia entre puntos.
 */
export function buildPetalPath(indexA, indexB, total, offsetDegrees = 0, bowRatio = 0.4) {
	const a = getPointPosition(indexA, total, offsetDegrees);
	const b = getPointPosition(indexB, total, offsetDegrees);
	const ax = parseFloat(a.left);
	const ay = parseFloat(a.top);
	const bx = parseFloat(b.left);
	const by = parseFloat(b.top);
	const midX = (ax + bx) / 2;
	const midY = (ay + by) / 2;
	const dx = bx - ax;
	const dy = by - ay;
	const c1x = midX - dy * bowRatio;
	const c1y = midY + dx * bowRatio;
	const c2x = midX + dy * bowRatio;
	const c2y = midY - dx * bowRatio;
	return `M ${ax} ${ay} Q ${c1x} ${c1y} ${bx} ${by} Q ${c2x} ${c2y} ${ax} ${ay} Z`;
}
