/**
 * Cálculos puros de la animación "agua que fluye" (ver FlowLayer.jsx).
 *
 * Trabajan con puntos [x, y] en el sistema 0-100 del reloj. Los destellos
 * recorren la figura pasando por cada punto seleccionado, en orden, y al
 * llegar al último vuelven al primero.
 */

const MIN_DURATION = 5; // segundos por vuelta completa
const MAX_DURATION = 16;
const SPEED = 22; // unidades del reloj por segundo (fluir lento, como el agua)

/** Longitud del recorrido cerrado que pasa por todos los puntos. */
export function closedPerimeter(points) {
	return points.reduce((total, point, i) => {
		const next = points[(i + 1) % points.length];
		return total + Math.hypot(next[0] - point[0], next[1] - point[1]);
	}, 0);
}

/**
 * Fracción (0-1) del recorrido en la que el destello llega a cada punto.
 * El primer punto es 0; el resto se acumula según la distancia recorrida.
 */
export function arrivalFractions(points) {
	const perimeter = closedPerimeter(points);
	if (perimeter === 0) return points.map(() => 0);
	let travelled = 0;
	return points.map((point, i) => {
		if (i > 0) {
			const prev = points[i - 1];
			travelled += Math.hypot(point[0] - prev[0], point[1] - prev[1]);
		}
		return travelled / perimeter;
	});
}

/**
 * Convierte puntos del sistema del reloj completo al de la figura, que
 * ocupa el 95% centrado del reloj (inset = 2.5 por lado). Con inset 0 no
 * cambia nada.
 */
export function toFigureFrame(points, inset = 0) {
	const scale = 1 - (2 * inset) / 100;
	return points.map(([x, y]) => [(x - inset) / scale, (y - inset) / scale]);
}

/**
 * Modelo de la animación: path de recorrido, duración de una vuelta y el
 * instante (en segundos) en que el destello llega a cada punto.
 * `path` opcional reemplaza el recorrido recto (p.ej. la curva de un
 * intervalo); en ese caso la longitud se estima algo mayor que la recta.
 */
export function buildFlowModel(points, { path, inset = 0 } = {}) {
	const framed = toFigureFrame(points, inset);
	const length = closedPerimeter(framed) * (path ? 1.15 : 1);
	const duration = Math.min(MAX_DURATION, Math.max(MIN_DURATION, length / SPEED));
	const motionPath = path || `M ${framed.map(([x, y]) => `${x} ${y}`).join(" L ")} Z`;
	const fractions = arrivalFractions(framed);
	return {
		motionPath,
		duration,
		points: framed.map(([x, y], i) => ({ x, y, arrival: fractions[i] * duration })),
	};
}
