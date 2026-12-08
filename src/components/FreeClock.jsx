import { useState } from "react";
import * as Tone from "tone";
import { getPointPosition, buildPolygonFromIndices, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import { useKeyboardPiano } from "../hooks/useKeyboardPiano";
import "../styles/dial.css";
import "../styles/freeClock.css";

const OCTAVE_OPTIONS = [2, 3, 4, 5, 6];

/**
 * Reloj cromático de exploración libre: el usuario toca las notas en el
 * orden que quiera para ir dibujando su propia figura sobre el círculo,
 * de forma puramente exploratoria (sin ningún tipo de evaluación).
 * Posición y polígono se calculan dinámicamente con geometryFunctions,
 * usando el mismo offset de -60° (raíz a las "10") que el resto de la app.
 */
const FreeClock = ({ notes, onSelectionChange }) => {
	const [selected, setSelected] = useState([]);
	const [octave, setOctave] = useState(4);
	const total = notes.length;

	const playIndex = index => {
		const note = notes[index];
		if (!note) return;
		const playableNote = note.length > 1 ? note[0] + note[1] : note;
		const synth = new Tone.Synth().toDestination();
		synth.triggerAttackRelease(`${playableNote}${octave}`, "8n", Tone.now());
	};

	const togglePoint = index => {
		playIndex(index);
		setSelected(prev => {
			const next = prev.includes(index) ? prev.filter(item => item !== index) : [...prev, index];
			onSelectionChange?.(next);
			return next;
		});
	};

	useKeyboardPiano(togglePoint);

	const reset = () => {
		setSelected([]);
		onSelectionChange?.([]);
	};

	const playSelection = mode => {
		if (selected.length === 0) return;
		const synth = new Tone.PolySynth(Tone.Synth).toDestination();
		const now = Tone.now();
		const notesToPlay = selected.map(index => {
			const note = notes[index];
			const playableNote = note.length > 1 ? note[0] + note[1] : note;
			return `${playableNote}${octave}`;
		});

		if (mode === "chord") {
			synth.triggerAttackRelease(notesToPlay, "4n", now);
		} else {
			notesToPlay.forEach((note, index) => {
				synth.triggerAttackRelease(note, "8n", now + index * 0.3);
			});
		}
	};

	const polygon = buildPolygonFromIndices(selected, total, ROOT_OFFSET_DEGREES);

	return (
		<section className="free-clock-container">
			<div className="free-clock">
				<div
					className="free-clock-figure"
					style={{ clipPath: selected.length >= 2 ? polygon : "polygon(0% 0%, 0% 0%)" }}
				></div>

				{notes.map((note, index) => {
					const { top, left } = getPointPosition(index, total, ROOT_OFFSET_DEGREES);
					const order = selected.indexOf(index);
					const isSelected = order !== -1;
					return (
						<button
							key={`${note}-${index}`}
							className={`free-note-point${isSelected ? " selected" : ""}`}
							style={{ top, left }}
							onClick={() => togglePoint(index)}
						>
							{note}
							{isSelected && <span className="order-badge">{order + 1}</span>}
						</button>
					);
				})}
			</div>

			<div className="free-clock-controls">
				<button onClick={() => playSelection("arpeggio")} disabled={selected.length === 0}>
					▶ Arpegio
				</button>
				<button onClick={() => playSelection("chord")} disabled={selected.length < 2}>
					▶ Simultáneo
				</button>
				<button onClick={reset} disabled={selected.length === 0}>
					↺ Reiniciar
				</button>
				<select
					className="free-clock-octave"
					value={octave}
					onChange={e => setOctave(Number(e.target.value))}
				>
					{OCTAVE_OPTIONS.map(opt => (
						<option key={opt} value={opt}>
							Octava {opt}
						</option>
					))}
				</select>
			</div>
			<p className="keyboard-hint">
				🎹 También puedes tocar con el teclado: <span>A W S E D F T G Y H U J</span>
			</p>
		</section>
	);
};

export default FreeClock;
