import { useEffect, useState } from "react";
import { playNote, playChord, playSequence, getPitch, getOctavePitch, stopAll } from "../utils/audioEngine";
import { getPointPosition, getPointCoords, buildPolygonFromIndices, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import FlowLayer from "./FlowLayer";
import KeyCaps from "./KeyCaps";
import ClockStickers from "./ClockStickers";
import KeyHint from "./KeyHint";
import OctaveBadge from "./OctaveBadge";
import PlayLabel from "./PlayLabel";
import OctaveSteps from "./OctaveSteps";
import OctaveSelect from "./OctaveSelect";
import { useIsPhone } from "../hooks/useIsPhone";
import PitchControls from "./PitchControls";
import PetalFigure from "./PetalFigure";
import { useOctaveKeys, OCTAVE_INDEX } from "../hooks/useKeyboardPiano";
import { useSustainedPiano } from "../hooks/useSustainedPiano";
import { getNoteColor, isAccidental } from "../utils/noteColors";
import { useNoteGlow } from "../hooks/useNoteGlow";
import "../styles/dial.css";
import "../styles/freeClock.css";
import { useT } from "../i18n/I18nProvider";

const OCTAVE_OPTIONS = [2, 3, 4, 5, 6];

/**
 * Reloj cromático de exploración libre: el usuario toca las notas en el
 * orden que quiera para ir dibujando su propia figura sobre el círculo,
 * de forma puramente exploratoria (sin ningún tipo de evaluación).
 * Posición y polígono se calculan dinámicamente con geometryFunctions,
 * usando el mismo offset de -60° (raíz a las "10") que el resto de la app.
 */
const FreeClock = ({ notes, onSelectionChange, children }) => {
	const t = useT();
	const isPhone = useIsPhone();
	const [selected, setSelected] = useState([]);
	const [octave, setOctave] = useState(4);
	const total = notes.length;
	const { isGlowing, flash, press, release, flashChord, flashSequence } = useNoteGlow();

	const playIndex = index => {
		if (playNote(getPitch(notes, index, octave))) flash(index);
	};

	const toggleSelection = index => {
		setSelected(prev => {
			const next = prev.includes(index) ? prev.filter(item => item !== index) : [...prev, index];
			onSelectionChange?.(next);
			return next;
		});
	};

	const togglePoint = index => {
		playIndex(index);
		toggleSelection(index);
	};

	// Teclado: marca/desmarca el punto y la nota suena mientras la tecla está pulsada (acordes de hasta 7 notas).
	useSustainedPiano({
		resolvePitch: index => (index === OCTAVE_INDEX ? getOctavePitch(notes, octave) : getPitch(notes, index, octave)),
		// La tecla "k" solo suena: no marca ningún punto del reloj.
		onPress: index => {
			if (index !== OCTAVE_INDEX) toggleSelection(index);
		},
		glow: { press, release },
	});
	useOctaveKeys(setOctave, OCTAVE_OPTIONS[0], OCTAVE_OPTIONS[OCTAVE_OPTIONS.length - 1]);

	const reset = () => {
		setSelected([]);
		onSelectionChange?.([]);
	};

	const playSelection = mode => {
		if (selected.length === 0) return;
		// En exploración libre se respeta el orden en que el usuario tocó las notas.
		const pitches = selected.map(index => getPitch(notes, index, octave));
		if (mode === "chord") {
			if (playChord(pitches)) flashChord(selected);
		} else if (playSequence(pitches)) {
			flashSequence(selected);
		}
	};

	useEffect(() => stopAll, []);

	const polygon = buildPolygonFromIndices(selected, total, ROOT_OFFSET_DEGREES);
	// El destello sigue el mismo orden en que el usuario fue tocando las notas.
	const flowPoints = selected.map(index => {
		const { x, y } = getPointCoords(index, total, ROOT_OFFSET_DEGREES);
		return [x, y];
	});

	return (
		<section className="free-clock-container">
			<div className="clock-layout">
				<ClockStickers mode="notation">
				<div className="clock-column">
				<div className="free-clock has-key-caps">
					<div
						className="free-clock-figure"
						style={{ clipPath: selected.length >= 2 ? polygon : "polygon(0% 0%, 0% 0%)" }}
					>
						<FlowLayer points={flowPoints} />
					</div>

					{notes.map((note, index) => {
						const { top, left } = getPointPosition(index, total, ROOT_OFFSET_DEGREES);
						const order = selected.indexOf(index);
						const isSelected = order !== -1;
						return (
							<button
								key={`${note}-${index}`}
								className={`free-note-point${isSelected ? " selected" : ""}${isGlowing(index) ? " is-glowing" : ""}`}
								style={{ top, left, "--note-color": getNoteColor(note) }}
								onClick={() => togglePoint(index)}
							>
								{note}
								{isSelected && <span className="order-badge">{order + 1}</span>}
							</button>
						);
					})}
					<OctaveSteps octave={octave} setOctave={setOctave} min={OCTAVE_OPTIONS[0]} max={OCTAVE_OPTIONS[OCTAVE_OPTIONS.length - 1]} />
					<OctaveBadge
						note={notes[0]}
						glowing={isGlowing(OCTAVE_INDEX)}
						onClick={() => {
							if (playNote(getOctavePitch(notes, octave))) flash(OCTAVE_INDEX);
						}}
					/>
					<KeyCaps
						isPressed={isGlowing}
						isSharp={index => isAccidental(notes[index])}
						noteColor={index => getNoteColor(notes[index])}
					/>
				</div>
				<PitchControls center={isPhone ? <OctaveSelect octave={octave} setOctave={setOctave} options={OCTAVE_OPTIONS} /> : null} />
				</div>
				</ClockStickers>

				<div className="clock-side">
					<div className="play-controls">
						<button
							type="button"
							className="play-button"
							onClick={() => playSelection("arpeggio")}
							disabled={selected.length === 0}
						>
							<span className="play-icon" aria-hidden="true" /><PlayLabel text={t("Melódico")} />
						</button>
						<button
							type="button"
							className="play-button"
							onClick={() => playSelection("chord")}
							disabled={selected.length < 2}
						>
							<span className="play-icon" aria-hidden="true" /><PlayLabel text={t("Armónico")} />
						</button>
					</div>
					<div className="free-clock-controls">
						<button type="button" onClick={reset} disabled={selected.length === 0}>
							{t("↺ Reiniciar")}
						</button>
						{!isPhone && (
							<OctaveSelect className="free-clock-octave" octave={octave} setOctave={setOctave} options={OCTAVE_OPTIONS} />
						)}
					</div>
					<KeyHint />
					{children}
				</div>
			</div>
		</section>
	);
};

export default FreeClock;
