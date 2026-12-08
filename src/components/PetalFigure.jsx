import { useId } from "react";
import { buildPetalPath, getPointCoords, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import { FlowShapes } from "./FlowLayer";

const TOTAL_NOTES = 12;

/**
 * Figura de "pétalo" (curva tipo mandala) que une exactamente dos notas del
 * reloj sin pasar por encima de las demás, con la animación de agua dentro.
 * Se usa en los intervalos y en cualquier figura de solo dos notas
 * (exploración libre y cuestionarios).
 */
const PetalFigure = ({ indexA, indexB, total = TOTAL_NOTES, bowRatio = 0.4 }) => {
	const flowId = useId().replace(/:/g, "");
	const petalPath = buildPetalPath(indexA, indexB, total, ROOT_OFFSET_DEGREES, bowRatio);
	const a = getPointCoords(indexA, total, ROOT_OFFSET_DEGREES);
	const b = getPointCoords(indexB, total, ROOT_OFFSET_DEGREES);
	return (
		<svg className="interval-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			<path d={petalPath} className="interval-petal" />
			<clipPath id={`${flowId}-petal`}>
				<path d={petalPath} />
			</clipPath>
			<g clipPath={`url(#${flowId}-petal)`}>
				<FlowShapes
					points={[
						[a.x, a.y],
						[b.x, b.y],
					]}
					path={petalPath}
					id={flowId}
				/>
			</g>
			<circle cx={a.x} cy={a.y} r="2.4" className="interval-dot" />
			<circle cx={b.x} cy={b.y} r="2.4" className="interval-dot" />
		</svg>
	);
};

export default PetalFigure;
