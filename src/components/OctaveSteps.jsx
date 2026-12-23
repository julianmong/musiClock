import { useT } from "../i18n/I18nProvider";

/**
 * Botones "-8va" y "+8va" para cambiar de octava, en las esquinas inferiores del reloj
 * (van dentro del reloj, posicionados sobre él). En equipos con teclado se muestran además
 * las teclas "-" y "+" dentro de cada botón (ver mobileTool.css).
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
				<kbd className="octave-step-key" aria-hidden="true">-</kbd>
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
				<kbd className="octave-step-key" aria-hidden="true">+</kbd>
			</button>
		</div>
	);
};

export default OctaveSteps;
