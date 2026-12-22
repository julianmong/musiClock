import { useT } from "../i18n/I18nProvider";

/**
 * Botones "-8va" y "+8va" para cambiar de octava con el dedo. Solo se ven en el móvil
 * (ver mobileTool.css), en las esquinas inferiores del reloj; en equipos con teclado
 * la octava se cambia con las teclas "-" y "+".
 */
const OctaveSteps = ({ octave, setOctave, min, max }) => {
	const t = useT();
	return (
		<div className="octave-steps">
			<button
				type="button"
				className="octave-step"
				onClick={() => setOctave(Math.max(min, octave - 1))}
				disabled={octave <= min}
				aria-label={t("Bajar una octava")}
			>
				<span aria-hidden="true">-8va</span>
			</button>
			<button
				type="button"
				className="octave-step"
				onClick={() => setOctave(Math.min(max, octave + 1))}
				disabled={octave >= max}
				aria-label={t("Subir una octava")}
			>
				<span aria-hidden="true">+8va</span>
			</button>
		</div>
	);
};

export default OctaveSteps;
