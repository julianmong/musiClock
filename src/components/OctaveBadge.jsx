import { getPointCoords, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import { getNoteColor } from "../utils/noteColors";
import { useT } from "../i18n/I18nProvider";

const TOTAL_NOTES = 12;

/**
 * Círculo pequeño junto a la nota raíz que representa la misma nota una octava arriba
 * (tecla "k"): muestra el nombre de la nota y una etiqueta "8va". Es un elemento aparte,
 * posicionado sobre el reloj: no modifica las figuras geométricas.
 *
 *  - note: nombre de la raíz (p. ej. "C").
 *  - glowing: true mientras suena.
 *  - onClick: toca la octava (en pantallas táctiles no hay tecla "k").
 */
const OctaveBadge = ({ note, glowing, onClick }) => {
	const t = useT();
	const { x, y } = getPointCoords(0, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
	return (
		<button
			type="button"
			className={`octave-badge${glowing ? " is-glowing" : ""}`}
			style={{ left: `${x}%`, top: `${y}%`, "--note-color": getNoteColor(note) }}
			onClick={onClick}
			aria-label={t("Octava de la nota raíz: {note}", { note })}
		>
			<span className="octave-badge-circle">{note}</span>
			<span className="octave-badge-label">8va</span>
			<kbd className="octave-badge-key">k</kbd>
		</button>
	);
};

export default OctaveBadge;
