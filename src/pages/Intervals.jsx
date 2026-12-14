import Clock from "../components/Clock";
import { intervalsNames } from "../constants/constants";
import { makeAnInterval } from "../utils/musicFunctions";
import { selectableCardProps, selectableCardClass } from "../utils/selectableCard";
import ClockWrapper from "../components/ClockWrapper";
import TopicQuiz from "../components/TopicQuiz";
import { useStore } from "../store";
import { useState } from "react";
import IntervalStaff from "../components/IntervalStaff";
import { intervalExamples, getClipUrl } from "../constants/intervalExamples";
import "../styles/clock.css";
import "../styles/cards/structure-card.css";
import "../styles/intervalos.css";

const categories = {
	perfect: {
		label: "Consonancia perfecta",
		description:
			"Son los intervalos más estables: suenan firmes y casi sin tensión, porque sus notas comparten muchos armónicos.",
	},
	imperfect: {
		label: "Consonancia imperfecta",
		description:
			"Suenan agradables pero con más color y movimiento. Son los que definen si un acorde es mayor o menor.",
	},
	dissonance: {
		label: "Disonancia",
		description: "Generan tensión y «piden» resolver hacia un intervalo más estable. Comparten pocos armónicos.",
	},
};

// Un elemento por intervalo, en el mismo orden que intervalsNames (0 a 12 semitonos).
const intervalInfo = [
	{
		category: "perfect",
		desc: "Dos notas idénticas: no hay distancia entre ellas. Es el punto de referencia desde el que se miden todos los demás intervalos.",
	},
	{
		category: "dissonance",
		desc: "El intervalo más pequeño de la música occidental: notas contiguas en el reloj. Suena tenso y muy cercano, ideal para crear suspenso.",
	},
	{
		category: "dissonance",
		desc: "Dos semitonos, es decir, un tono entero. Suena abierto y con movimiento natural, como los primeros pasos de una escala mayor.",
	},
	{
		category: "imperfect",
		desc: "Define el color menor: suena oscuro y melancólico. Es la base de los acordes menores.",
	},
	{
		category: "imperfect",
		desc: "Define el color mayor: suena luminoso y estable. Es la base de los acordes mayores.",
	},
	{
		category: "perfect",
		desc: "Suena estable y de «apertura», como el inicio de una marcha. Junto a la quinta justa completa la octava (5 + 7 = 12 semitonos).",
	},
	{
		category: "dissonance",
		desc: "Divide la octava exactamente por la mitad: queda en el punto opuesto del reloj. Es el intervalo más inestable y pide resolver.",
	},
	{
		category: "perfect",
		desc: "El intervalo más estable después de la octava. Suena firme y sin tensión, y es el pilar de casi todos los acordes.",
	},
	{
		category: "imperfect",
		desc: "Suena nostálgico y dramático. Es la inversión de la tercera mayor (4 + 8 = 12 semitonos).",
	},
	{
		category: "imperfect",
		desc: "Suena dulce y brillante. Es la inversión de la tercera menor (3 + 9 = 12 semitonos).",
	},
	{
		category: "dissonance",
		desc: "Suena inconcluso y con aire de blues. Es el intervalo característico de los acordes dominantes.",
	},
	{
		category: "dissonance",
		desc: "Está a solo un semitono de la octava, de ahí su tensión aguda y expectante. Es el color de los acordes maj7.",
	},
	{
		category: "perfect",
		desc: "La misma nota con el doble de frecuencia: suena igual pero más aguda. Cierra el círculo del reloj y completa el recorrido.",
	},
];

const intervalQuizQuestions = Array.from({ length: 11 }, (_, i) => {
	const semitones = i + 1;
	return {
		prompt: `Toca la nota que forma un intervalo de "${intervalsNames[semitones]}" con la raíz (la nota amarilla).`,
		answerIndices: [0, semitones],
		explanation: `La distancia entre ambas notas es de ${semitones} semitono${semitones === 1 ? "" : "s"}.`,
	};
});

function formatSemitones(semitones) {
	return `${semitones} semitono${semitones === 1 ? "" : "s"}`;
}

const Intervalos = () => {
	const [intervalSelection, setIntervalSelection] = useState(0);
	const baseNotes = useStore(store => store.baseNotes);
	const baseAccidental = useStore(store => store.baseAccidental);

	const [openSignal, setOpenSignal] = useState(0);
	// Tarjeta cuyo fragmento de la grabación está abierto (solo una a la vez) y un contador para reiniciarlo.
	const [openClip, setOpenClip] = useState({ semitones: null, run: 0 });

	function toggleClip(event, semitones) {
		event.stopPropagation(); // no seleccionar la tarjeta
		setOpenClip(current =>
			current.semitones === semitones ? { semitones: null, run: current.run } : { semitones, run: current.run + 1 }
		);
	}

	// Al elegir una tarjeta se muestra ese intervalo en el reloj (y en móvil se abre el panel).
	function selectFromCard(semitones) {
		setIntervalSelection(semitones);
		setOpenSignal(count => count + 1);
	}

	function handleIntervalSelection(e) {
		setIntervalSelection(parseInt(e.target.value));
	}

	// La octava justa (12) vuelve a la misma nota, una octava más arriba.
	function getNotesLabel(semitones) {
		const notes = makeAnInterval(baseNotes[0], baseAccidental, semitones);
		return semitones === 12 ? `${notes[0]} - ${notes[0]}'` : notes.join(" - ");
	}

	return (
		<section className="topic-page intervals">
			<ClockWrapper openSignal={openSignal}>
				<Clock intervalSemitones={intervalSelection}>
					<div className="controls">
						<select name="intervals" id="intervals" onChange={handleIntervalSelection} value={intervalSelection}>
							{intervalsNames.map((interval, index) => (
								<option key={interval} value={index}>
									{interval}
								</option>
							))}
						</select>
					</div>
					<div className="result-container">
						<h3>
							{getNotesLabel(intervalSelection)}{" "}
							<span className="semitones">{formatSemitones(intervalSelection)}</span>
						</h3>
					</div>
				</Clock>
			</ClockWrapper>

			<div className="topic-body">
				<section className="topic-content">
					<div className="topic-introduction">
						<h2>Intervalos</h2>
						<p>
							Un intervalo es la distancia entre dos notas, y se mide en <strong>semitonos</strong>. En el reloj
							cromático, cada paso hacia la nota contigua (en el sentido de las manecillas) equivale a 1
							semitono: es la unidad con la que se miden todos los demás intervalos.
						</p>
						<p>
							Si las dos notas suenan a la vez, el intervalo es <strong>armónico</strong>; si suenan una tras
							otra, es <strong>melódico</strong>. Aquí trabajamos los intervalos simples, que no superan la
							octava (12 semitonos).
						</p>
						<p>
							La nota amarilla es el punto de partida. Elige un intervalo en el selector del reloj y verás la
							curva que une ambas notas.
						</p>
					</div>
				</section>

				<section className="topic-explanation">
					<h3>¿Cómo se clasifican?</h3>
					<div className="structure-grid">
						{Object.entries(categories).map(([key, category]) => (
							<div key={key} className={`structure-card is-${key}`}>
								<h3>{category.label}</h3>
								<p>{category.description}</p>
							</div>
						))}
					</div>
				</section>

				<section className="topic-explanation">
					<h3>Los 13 intervalos simples</h3>
					<p className="section-hint">
						Cada tarjeta indica la distancia en semitonos, las notas que forma con la raíz que tengas
						seleccionada y un fragmento real de una grabación de jazz donde suena ese intervalo: lo escuchas
						con el botón y ves en el pentagrama las dos notas que se oyen en la canción. Haz click en una tarjeta
						para ver el intervalo en el reloj.
					</p>
					<div className="structure-grid">
						{intervalInfo.map((info, semitones) => (
							<div
								key={semitones}
								className={`structure-card is-${info.category} ${selectableCardClass(semitones === intervalSelection)}`}
								{...selectableCardProps(semitones === intervalSelection, () => selectFromCard(semitones))}
							>
								<h3>{intervalsNames[semitones]}</h3>
								<span className="structure-formula">
									{formatSemitones(semitones)} · {getNotesLabel(semitones)}
								</span>
								<span className="interval-tag">{categories[info.category].label}</span>
								<p>{info.desc}</p>
								<div className="interval-reference">
									<p>
										<strong>Referencia:</strong> {intervalExamples[semitones].song}
									</p>
									<IntervalStaff
										noteNames={intervalExamples[semitones].notes}
										semitones={semitones}
										direction={intervalExamples[semitones].direction}
										firstOctave={intervalExamples[semitones].firstOctave}
										label={`Notas del fragmento de ${intervalExamples[semitones].song}: ${intervalExamples[semitones].notes.join(" - ")}`}
									/>
									<p className="interval-notes-caption">
										Las dos primeras notas {intervalExamples[semitones].by} son{" "}
										<strong>{intervalExamples[semitones].notes.join(" → ")}</strong>
										{intervalExamples[semitones].direction < 0 ? " (intervalo descendente)" : ""}: este es el
										fragmento que suena como referencia.
									</p>
									<button
										type="button"
										className={`play-button example-play${openClip.semitones === semitones ? " is-playing" : ""}`}
										onClick={event => toggleClip(event, semitones)}
										onKeyDown={event => event.stopPropagation()}
									>
										<span className="play-icon" aria-hidden="true" />
										{openClip.semitones === semitones ? "Cerrar fragmento" : "Escuchar fragmento"}
									</button>
									{openClip.semitones === semitones && (
										<div className="clip-player" onClick={event => event.stopPropagation()}>
											<iframe
												key={openClip.run}
												src={getClipUrl(intervalExamples[semitones])}
												title={`Fragmento de ${intervalExamples[semitones].song}`}
												allow="autoplay; encrypted-media; picture-in-picture"
												allowFullScreen
												loading="lazy"
											/>
										</div>
									)}
								</div>
							</div>
						))}
					</div>
				</section>

				<TopicQuiz title="Intervalos" questions={intervalQuizQuestions} />
			</div>
		</section>
	);
};
export default Intervalos;
