import { useStore } from "../store";
import { useT } from "../i18n/I18nProvider";

/**
 * Fila bajo el reloj: la nota raíz a la izquierda y, a la misma altura y a la derecha,
 * el selector de alteración (cuadrado, como el de la raíz) (solo símbolos: #/b, # o b).
 * En el móvil, `center` (el selector de octava) va entre los dos.
 * Lee y escribe directamente en el store, así que sirve igual en todas las secciones.
 */
const ACCIDENTAL_OPTIONS = [
	{ value: "#/b", label: "#/b", name: "Enarmónicos (sostenidos y bemoles)" },
	{ value: "#", label: "#", name: "Sostenidos" },
	{ value: "b", label: "b", name: "Bemoles" },
];

const PitchControls = ({ center = null }) => {
	const t = useT();
	const baseNotes = useStore(store => store.baseNotes);
	const baseAccidental = useStore(store => store.baseAccidental);
	const setBaseNotes = useStore(store => store.setBaseNotes);
	const setBaseAccidental = useStore(store => store.setBaseAccidental);

	const handleRootNote = e => {
		setBaseNotes(e.target.value, baseAccidental);
		setBaseAccidental(baseAccidental);
	};
	const handleAccidental = e => {
		setBaseAccidental(e.target.value);
		setBaseNotes(baseNotes[0], e.target.value);
	};
	const current = ACCIDENTAL_OPTIONS.find(o => o.value === baseAccidental);

	return (
		<div className="pitch-controls">
			<label className="control-field pitch-root">
				<span className="control-label">{t("Raíz")}</span>
				<select name="musicNotes" id="music-notes" onChange={handleRootNote} value={baseNotes[0]} aria-label={t("Nota raíz")}>
					{baseNotes.map(note => (
						<option key={note}>{note}</option>
					))}
				</select>
			</label>
			{center && <div className="pitch-octave">{center}</div>}
			<label className="control-field pitch-accidental">
				<span className="control-label">{t("Alteración")}</span>
				<select
					name="accidentals"
					id="accidentals"
					onChange={handleAccidental}
					value={baseAccidental}
					aria-label={t("Alteraciones: {name}", { name: current ? t(current.name) : "" })}
					title={current ? t(current.name) : t("Alteraciones")}
				>
					{ACCIDENTAL_OPTIONS.map(o => (
						<option key={o.value} value={o.value} title={t(o.name)}>
							{o.label}
						</option>
					))}
				</select>
			</label>
		</div>
	);
};

export default PitchControls;
