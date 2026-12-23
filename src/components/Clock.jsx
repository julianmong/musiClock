import { useStore } from "../store";
import "../styles/dial.css";
import "../styles/clock.css";
import { playNote, playChord, playSequence, playUnison, ARPEGGIO_STEP_MS, getPitch, getPitches, getOctavePitch, stopAll } from "../utils/audioEngine";
import { getPointPosition, getPointCoords, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import FlowLayer from "./FlowLayer";
import ClockStickers from "./ClockStickers";
import PetalFigure from "./PetalFigure";
import { useOctaveKeys, OCTAVE_INDEX } from "../hooks/useKeyboardPiano";
import { useSustainedPiano } from "../hooks/useSustainedPiano";
import { getNoteColor, isAccidental } from "../utils/noteColors";
import { useNoteGlow } from "../hooks/useNoteGlow";
import { useEffect, useRef, useState } from "react";
import KeyCaps from "./KeyCaps";
import KeyHint from "./KeyHint";
import OctaveBadge from "./OctaveBadge";
import PlayLabel from "./PlayLabel";
import OctaveSteps from "./OctaveSteps";
import OctaveSelect from "./OctaveSelect";
import { useIsPhone } from "../hooks/useIsPhone";
import PitchControls from "./PitchControls";
import { useT } from "../i18n/I18nProvider";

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
const Clock = ({ polygon, notesAvailable, intervalSemitones, showMelodic = true, showHarmonic = true, closeMelodicWithOctave = false, centerAction = null, stickers = true, selector, children }) => {
	const t = useT();
	const isPhone = useIsPhone();
	const baseNotes = useStore(store => store.baseNotes);
	const [octave, setOctave] = useState(4);
	const { isGlowing, flash, press, release, flashChord, flashSequence } = useNoteGlow();
	const isIntervalMode = intervalSemitones !== undefined && intervalSemitones !== null;

	// Puntos que recorre la animación en escalas y acordes: las notas de la estructura.
	const flowPoints =
		!isIntervalMode && polygon && notesAvailable
			? baseNotes
				.map((note, index) => (notesAvailable.includes(note) ? index : -1))
				.filter(index => index >= 0)
				.map(index => {
					const { x, y } = getPointCoords(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
					return [x, y];
				})
			: [];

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
		if (!baseNotes[index] || isNoteDisabled(index)) return;
		if (playNote(getPitch(baseNotes, index, octave))) flash(index);
	};

	// Notas que forman la figura actual: raíz + destino (intervalo) o las
	// notas de la escala/acorde. La octava justa se cierra una octava arriba.
	const structureIndices = isIntervalMode
		? [...new Set([0, intervalTargetIndex])]
		: baseNotes.map((note, index) => (notesAvailable?.includes(note) || index === 0 ? index : -1)).filter(i => i >= 0);
	const isUnison = isIntervalMode && parseInt(intervalSemitones) === 0;
	const closesWithOctave = (isIntervalMode && parseInt(intervalSemitones) === 12) || (!isIntervalMode && closeMelodicWithOctave);
	const structurePitches = () => getPitches(baseNotes, structureIndices, octave, { closeWithOctave: closesWithOctave });
	// Cuando la figura cierra en la octava (8J o escalas), la última nota ilumina el círculo "8va", no la raíz.
	const isPerfectOctave = isIntervalMode && parseInt(intervalSemitones) === 12;
	const sequenceIndices = [...structureIndices].sort((a, b) => a - b).concat(closesWithOctave ? [OCTAVE_INDEX] : []);
	const playMelodic = () => {
		// Unísono: la misma nota dos veces seguidas.
		if (isUnison) {
			const pitch = getPitch(baseNotes, 0, octave);
			if (playSequence([pitch, pitch])) flashSequence([0, 0]);
			return;
		}
		if (playSequence(structurePitches())) flashSequence(sequenceIndices);
	};
	const playHarmonic = () => {
		// Unísono: la misma nota a la vez con dos timbres distintos.
		if (isUnison) {
			if (playUnison(getPitch(baseNotes, 0, octave))) flashChord([0]);
			return;
		}
		if (playChord(structurePitches())) flashChord(isPerfectOctave ? [...structureIndices, OCTAVE_INDEX] : structureIndices);
	};

	const playOctave = () => {
		if (playNote(getOctavePitch(baseNotes, octave))) flash(OCTAVE_INDEX);
	};

	// Botón central (página de inicio): toca la escala y, cuando termina, avisa con onFinish.
	const [launching, setLaunching] = useState(false);
	const launchTimer = useRef(null);
	const launchFromCenter = event => {
		if (launching || !centerAction) return;
		const rect = event.currentTarget.getBoundingClientRect();
		const origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
		setLaunching(true);
		playMelodic();
		const duration = (sequenceIndices.length - 1) * ARPEGGIO_STEP_MS + 750;
		launchTimer.current = setTimeout(() => centerAction.onFinish?.(origin), duration);
	};

	// Al salir de la página no debe quedar nada sonando.
	useEffect(
		() => () => {
			clearTimeout(launchTimer.current);
			stopAll();
		},
		[]
	);

	// Teclado: la nota suena mientras la tecla está pulsada (acordes de hasta 7 notas).
	useSustainedPiano({
		resolvePitch: index =>
			index === OCTAVE_INDEX
				? getOctavePitch(baseNotes, octave)
				: !baseNotes[index] || isNoteDisabled(index)
					? null
					: getPitch(baseNotes, index, octave),
		glow: { press, release },
	});
	useOctaveKeys(setOctave, OCTAVE_OPTIONS[0], OCTAVE_OPTIONS[OCTAVE_OPTIONS.length - 1]);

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

		return <PetalFigure indexA={0} indexB={intervalTargetIndex} />;
	};

	return (
		<section className="clock-container">
			<div className="clock-layout">
				<ClockStickers mode={stickers} selector={selector}>
				<div className="clock-column">
				<div className="clock has-key-caps">
					{isIntervalMode ? (
						renderIntervalFigure()
					) : (
						<div
							className="music-scale-figure"
							style={{ clipPath: polygon ? polygon : "polygon(0% 0%, 0% 0%)" }}
						>
							<FlowLayer points={flowPoints} />
						</div>
					)}

					{baseNotes.map((note, index) => {
						const disabled = isNoteDisabled(index);
						const { top, left } = getPointPosition(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
						return (
							<button
								key={note}
								className={`note-point${index === 0 ? " is-root" : ""}${disabled && index !== 0 ? " is-disabled" : ""}${isGlowing(index) ? " is-glowing" : ""}`}
								onClick={() => playNoteAtIndex(index)}
								disabled={index === 0 ? false : disabled}
								style={{ top, left, "--note-color": getNoteColor(note) }}
							>
								{note}
							</button>
						);
					})}
					{centerAction && (
						<button
							type="button"
							className={`clock-center-logo${launching ? " is-launching" : ""}`}
							onClick={launchFromCenter}
							aria-label={centerAction.label}
							title={centerAction.label}
						>
							{centerAction.content}
						</button>
					)}
					<OctaveSteps octave={octave} setOctave={setOctave} min={OCTAVE_OPTIONS[0]} max={OCTAVE_OPTIONS[OCTAVE_OPTIONS.length - 1]} />
					<OctaveBadge
						note={baseNotes[0]}
						glowing={isGlowing(OCTAVE_INDEX)}
						onClick={() => playOctave()}
					/>
					<KeyCaps
						isPressed={isGlowing}
						isMuted={index => index !== 0 && isNoteDisabled(index)}
						isSharp={index => isAccidental(baseNotes[index])}
						noteColor={index => getNoteColor(baseNotes[index])}
					/>
				</div>
				<PitchControls center={isPhone ? <OctaveSelect name="octave" id="octave" octave={octave} setOctave={setOctave} options={OCTAVE_OPTIONS} /> : null} />
				</div>
				</ClockStickers>

				<div className="clock-side">
					<div className="play-controls">
						{showMelodic && (
							<button type="button" className="play-button" onClick={playMelodic}>
								<span className="play-icon" aria-hidden="true" /><PlayLabel text={t("Melódico")} />
							</button>
						)}
						{showHarmonic && (
							<button type="button" className="play-button" onClick={playHarmonic}>
								<span className="play-icon" aria-hidden="true" /><PlayLabel text={t("Armónico")} />
							</button>
						)}
					</div>
					{!isPhone && (
						<section className="controls octave-controls">
							<OctaveSelect name="octave" id="octave" octave={octave} setOctave={setOctave} options={OCTAVE_OPTIONS} />
						</section>
					)}
					<KeyHint />
					{children}
				</div>
			</div>
		</section>
	);
};
export default Clock;
