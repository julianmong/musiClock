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
 * Igual que getPointPosition, pero devuelve números {x, y} (0-100) en vez de
 * strings con "%". Útil para dibujar en SVG con viewBox="0 0 100 100".
 */
export function getPointCoords(index, total, offsetDegrees = 0) {
	const { top, left } = getPointPosition(index, total, offsetDegrees);
	return { x: parseFloat(left), y: parseFloat(top) };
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
 * Construye un path SVG en forma de "pétalo" (lente) entre dos notas del
 * círculo, pensado para que NO pase por encima de ninguna otra nota.
 *
 * Como las demás notas están sobre el borde del círculo, ambas curvas se
 * abomban únicamente hacia el centro del reloj: la curva interior lo hace
 * mucho (da la forma de pétalo/mandala) y la exterior solo un poco, lo
 * justo para separarse de las notas intermedias. Si la cuerda pasa por el
 * centro (tritono) no hay un "lado interior", y el pétalo se abomba
 * simétricamente hacia ambos lados.
 *
 * `bowRatio` es la profundidad de la curva interior respecto a la longitud
 * de la cuerda entre ambas notas.
 */
export function buildPetalPath(indexA, indexB, total, offsetDegrees = 0, bowRatio = 0.22) {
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
	const chordLength = Math.hypot(dx, dy);

	// Dirección unitaria desde el punto medio de la cuerda hacia el centro.
	const toCenterX = CENTER_PERCENT - midX;
	const toCenterY = CENTER_PERCENT - midY;
	const toCenterLength = Math.hypot(toCenterX, toCenterY);

	let c1x, c1y, c2x, c2y;
	if (toCenterLength < 1) {
		// Cuerda por el centro: abombado simétrico, perpendicular a la cuerda.
		const nx = -dy / (chordLength || 1);
		const ny = dx / (chordLength || 1);
		const bow = 2 * bowRatio * chordLength;
		c1x = midX + nx * bow;
		c1y = midY + ny * bow;
		c2x = midX - nx * bow;
		c2y = midY - ny * bow;
	} else {
		const ux = toCenterX / toCenterLength;
		const uy = toCenterY / toCenterLength;
		// En una curva de Bézier cuadrática la flecha máxima es la mitad del
		// desplazamiento del punto de control, de ahí el factor 2.
		const innerBow = 2 * bowRatio * chordLength;
		const outerBow = 2 * 0.05 * chordLength;
		c1x = midX + ux * innerBow;
		c1y = midY + uy * innerBow;
		c2x = midX + ux * outerBow;
		c2y = midY + uy * outerBow;
	}
	return `M ${ax} ${ay} Q ${c1x} ${c1y} ${bx} ${by} Q ${c2x} ${c2y} ${ax} ${ay} Z`;
}
