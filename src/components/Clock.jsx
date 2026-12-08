import { useStore } from "../store";
import "../styles/dial.css";
import "../styles/clock.css";
import * as Tone from "tone";
import { getPointPosition, buildPetalPath, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import { useKeyboardPiano } from "../hooks/useKeyboardPiano";
import { useState } from "react";

const OCTAVE_OPTIONS = [2, 3, 4, 5, 6];
const TOTAL_NOTES = 12;

/**
 * Clock se usa en Intervalos, Escalas y Acordes.
 *
 * - Si se recibe `intervalSemitones` (0-12), se activa el "modo intervalo":
 *   en vez de rellenar un polígono se dibuja una curva (pétalo) entre la
 *   raíz y la nota destino, salvo casos especiales: 0 (unísono, un punto)
 *   y 12 (octava, un anillo completo).
 * - Si no, se usa el modo clásico de `polygon` (clip-path), para escalas
 *   y acordes de 3+ notas.
 */
const Clock = ({ polygon, notesAvailable, intervalSemitones }) => {
	const baseNotes = useStore(store => store.baseNotes);
	const baseAccidental = useStore(store => store.baseAccidental);
	const setBaseNotes = useStore(store => store.setBaseNotes);
	const setBaseAccidental = useStore(store => store.setBaseAccidental);
	const indexOfC = baseNotes.indexOf("C");
	const [octave, setOctave] = useState(3);
	const isIntervalMode = intervalSemitones !== undefined && intervalSemitones !== null;

	const handleAccidental = e => {
		setBaseAccidental(e.target.value);
		setBaseNotes(baseNotes[0], e.target.value);
	};
	const handleRootNote = e => {
		setBaseNotes(e.target.value, baseAccidental);
		setBaseAccidental(baseAccidental);
	};
	const handleOctave = e => setOctave(Number(e.target.value));

	// En modo intervalo solo suenan la raíz y la nota destino (12 semitonos
	// = la misma raíz, una octava arriba); en escalas y acordes, las notas
	// que pertenecen a la estructura.
	const intervalTargetIndex = isIntervalMode ? ((parseInt(intervalSemitones) % 12) + 12) % 12 : null;

	const isNoteDisabled = index => {
		if (index === 0) return false;
		if (isIntervalMode) return index !== intervalTargetIndex;
		if (!notesAvailable) return false;
		return !notesAvailable.includes(baseNotes[index]);
	};

	const playNoteAtIndex = index => {
		const note = baseNotes[index];
		if (!note || isNoteDisabled(index)) return;
		const playThisNote = note.length > 1 ? note[0] + note[1] : note;
		const noteOctave = baseNotes[0] !== "C" && index >= indexOfC ? octave + 1 : octave;
		const synth = new Tone.Synth().toDestination();
		synth.triggerAttackRelease(`${playThisNote}${noteOctave}`, "8n", Tone.now());
	};

	useKeyboardPiano(playNoteAtIndex);

	const renderIntervalFigure = () => {
		const semitones = parseInt(intervalSemitones);

		if (semitones === 0) {
			const p = getPointPosition(0, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
			return (
				<svg className="interval-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
					<circle cx={parseFloat(p.left)} cy={parseFloat(p.top)} r="5" className="interval-unison-dot" />
				</svg>
			);
		}

		if (semitones === 12) {
			return (
				<svg className="interval-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
					<circle cx="50" cy="50" r="47" className="interval-octave-ring" />
				</svg>
			);
		}

		const targetIndex = ((semitones % 12) + 12) % 12;
		const petalPath = buildPetalPath(0, targetIndex, TOTAL_NOTES, ROOT_OFFSET_DEGREES, 0.4);
		const p1 = getPointPosition(0, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
		const p2 = getPointPosition(targetIndex, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
		return (
			<svg className="interval-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
				<path d={petalPath} className="interval-petal" />
				<circle cx={parseFloat(p1.left)} cy={parseFloat(p1.top)} r="2.4" className="interval-dot" />
				<circle cx={parseFloat(p2.left)} cy={parseFloat(p2.top)} r="2.4" className="interval-dot" />
			</svg>
		);
	};

	return (
		<section className="clock-container">
			<div className="clock">
				{isIntervalMode ? (
					renderIntervalFigure()
				) : (
					<div
						className="music-scale-figure"
						style={{ clipPath: polygon ? polygon : "polygon(0% 0%, 0% 0%)" }}
					></div>
				)}

				{baseNotes.map((note, index) => {
					const disabled = isNoteDisabled(index);
					const { top, left } = getPointPosition(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
					return (
						<button
							key={note}
							className={`note-point${index === 0 ? " is-root" : ""}${disabled && index !== 0 ? " is-disabled" : ""}`}
							onClick={() => playNoteAtIndex(index)}
							disabled={index === 0 ? false : disabled}
							style={{ top, left }}
						>
							{note}
						</button>
					);
				})}
			</div>

			<section className="controls">
				<select name="musicNotes" id="music-notes" onChange={handleRootNote} value={baseNotes[0]}>
					{baseNotes.map(note => (
						<option key={note}>{note}</option>
					))}
				</select>
				<select name="accidentals" id="accidentals" onChange={handleAccidental} value={baseAccidental}>
					<option value="#/b">Enarmónicos (#/b)</option>
					<option value="#">Sostenidos (#)</option>
					<option value="b">Bemoles (b)</option>
				</select>
				<select name="octave" id="octave" onChange={handleOctave} value={octave}>
					{OCTAVE_OPTIONS.map(opt => (
						<option key={opt} value={opt}>
							Octava {opt}
						</option>
					))}
				</select>
			</section>
			<p className="keyboard-hint">
				🎹 También puedes tocar con el teclado: <span>A W S E D F T G Y H U J</span>
			</p>
		</section>
	);
};
export default Clock;
