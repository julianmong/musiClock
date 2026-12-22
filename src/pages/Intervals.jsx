import Clock from "../components/Clock";
import { intervalsNames } from "../constants/constants";
import { makeAnInterval } from "../utils/musicFunctions";
import { selectableCardProps, selectableCardClass } from "../utils/selectableCard";
import ClockWrapper from "../components/ClockWrapper";
import TopicQuiz from "../components/TopicQuiz";
import { useStore } from "../store";
import { useState } from "react";
import { useT } from "../i18n/I18nProvider";
import IntervalStaff from "../components/IntervalStaff";
import { intervalExamples, getClipUrl } from "../constants/intervalExamples";
import "../styles/clock.css";
import "../styles/cards/structure-card.css";
import "../styles/intervalos.css";

const categories = {
	perfect: {
		label: "Consonancia perfecta",
		description:
			"Unísono, 4J, 5J y 8J. Inversiones: unísono ↔ 8J y 4J ↔ 5J.",
	},
	imperfect: {
		label: "Consonancia imperfecta",
		description:
			"Terceras y sextas (3m, 3M, 6m, 6M). Inversiones: 3m ↔ 6M y 3M ↔ 6m. Las terceras fijan la cualidad mayor o menor de la tríada.",
	},
	dissonance: {
		label: "Disonancia",
		description:
			"Segundas, séptimas y tritono (2m, 2M, 7m, 7M, tritono). Inversiones: 2m ↔ 7M y 2M ↔ 7m; el tritono es su propia inversión.",
	},
};

// Un elemento por intervalo, en el mismo orden que intervalsNames (0 a 12 semitonos).
const intervalInfo = [
	{
		category: "perfect",
		desc: "Unísono: 0 semitonos (0 cents). Su inversión es la octava justa (0 + 12 semitonos).",
	},
	{
		category: "dissonance",
		desc: "1 semitono (100 cents). Inversión: 7M (1 + 11 = 12). Es la menor distancia del sistema temperado: separa notas contiguas del reloj.",
	},
	{
		category: "dissonance",
		desc: "2 semitonos (200 cents). Inversión: 7m (2 + 10 = 12). Equivale a dos segundas menores.",
	},
	{
		category: "imperfect",
		desc: "3 semitonos (300 cents). Inversión: 6M (3 + 9 = 12). Define la cualidad menor de la tríada (1 y ♭3).",
	},
	{
		category: "imperfect",
		desc: "4 semitonos (400 cents). Inversión: 6m (4 + 8 = 12). Define la cualidad mayor de la tríada (1 y 3).",
	},
	{
		category: "perfect",
		desc: "5 semitonos (500 cents). Inversión: 5J (5 + 7 = 12). Es la distancia entre cuerdas contiguas de la guitarra en afinación estándar, excepto entre SOL y SI.",
	},
	{
		category: "dissonance",
		desc: "6 semitonos (600 cents). Divide la octava en dos partes iguales: es su propia inversión (6 + 6 = 12). Se escribe como 4.ª aumentada o 5.ª disminuida.",
	},
	{
		category: "perfect",
		desc: "7 semitonos (700 cents). Inversión: 4J (7 + 5 = 12). Es el intervalo generador del círculo de quintas y separa la raíz de la 5.ª en las tríadas mayor y menor.",
	},
	{
		category: "imperfect",
		desc: "8 semitonos (800 cents). Inversión: 3M (8 + 4 = 12).",
	},
	{
		category: "imperfect",
		desc: "9 semitonos (900 cents). Inversión: 3m (9 + 3 = 12).",
	},
	{
		category: "dissonance",
		desc: "10 semitonos (1000 cents). Inversión: 2M (10 + 2 = 12). Es la séptima de los acordes dominante (7) y menor con séptima (m7).",
	},
	{
		category: "dissonance",
		desc: "11 semitonos (1100 cents). Inversión: 2m (11 + 1 = 12). Es la séptima del acorde maj7 y queda a 1 semitono de la octava.",
	},
	{
		category: "perfect",
		desc: "12 semitonos (1200 cents). Su inversión es el unísono (12 + 0 = 12). Es la misma nota en otro registro y coincide con la raíz en el reloj.",
	},
];

function buildQuizQuestions(t) {
	const questions = Array.from({ length: 11 }, (_, i) => {
		const semitones = i + 1;
		return {
			prompt: t('Toca la nota que forma un intervalo de "{name}" con la raíz (la nota naranja).', { name: t(intervalsNames[semitones]) }),
			answerIndices: [0, semitones],
			explanation: t("La distancia entre ambas notas es de {n}.", { n: formatSemitones(t, semitones) }),
		};
	});
	// La octava justa cae en el mismo punto del reloj que la raíz: se responde con el botón "+8va".
	questions.push({
		prompt: t('Forma una "{name}" con la raíz (la nota naranja): pulsa "+8va" para subirla una octava.', { name: t(intervalsNames[12]) }),
		answerIndices: [0],
		answerOctave: true,
		explanation: t("La octava es la misma nota con el doble de frecuencia: son 12 semitonos y por eso cae en el mismo punto del reloj."),
	});
	return questions;
}

function formatSemitones(t, semitones) {
	return t(semitones === 1 ? "{n} semitono" : "{n} semitonos", { n: semitones });
}

const Intervalos = () => {
	const t = useT();
	const quizQuestions = buildQuizQuestions(t);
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
				<Clock intervalSemitones={intervalSelection}
					selector={<select aria-label={t("Intervalo")} name="intervals" id="intervals" onChange={handleIntervalSelection} value={intervalSelection}>
							{intervalsNames.map((interval, index) => (
								<option key={interval} value={index}>
									{t(interval)}
								</option>
							))}
						</select>}
				>
					<div className="result-container">
						<h3>
							{getNotesLabel(intervalSelection)}{" "}
							<span className="semitones">{formatSemitones(t, intervalSelection)}</span>
						</h3>
					</div>
				</Clock>
			</ClockWrapper>

			<div className="topic-body">
				<section className="topic-content">
					<div className="topic-introduction">
						<h2>{t("Intervalos")}</h2>
						<p>
							{t.rich("Un intervalo es la distancia entre dos notas, y se mide en <b>semitonos</b>. En el reloj cromático, cada paso hacia la nota contigua (en el sentido de las manecillas) equivale a 1 semitono: es la unidad con la que se miden todos los demás intervalos.")}
						</p>
						<p>
							{t.rich("Si las dos notas suenan a la vez, el intervalo es <b>armónico</b>; si suenan una tras otra, es <b>melódico</b>. Aquí trabajamos los intervalos simples, que no superan la octava (12 semitonos).")}
						</p>
						<p>
							{t("La nota naranja es el punto de partida. Elige un intervalo en el selector del reloj y verás la curva que une ambas notas.")}
						</p>
					</div>
				</section>

				<section className="topic-explanation">
					<h3>{t("¿Cómo se clasifican?")}</h3>
					<div className="structure-grid">
						{Object.entries(categories).map(([key, category]) => (
							<div key={key} className={`structure-card is-${key}`}>
								<h3>{t(category.label)}</h3>
								<p>{t(category.description)}</p>
							</div>
						))}
					</div>
				</section>

				<section className="topic-explanation">
					<h3>{t("Los 13 intervalos simples")}</h3>
					<p className="section-hint">
						{t("Cada tarjeta indica la distancia en semitonos, las notas que forma con la raíz que tengas seleccionada, sus datos técnicos (cents e inversión) y un fragmento real de una grabación de jazz donde suena ese intervalo: lo escuchas con el botón y ves en el pentagrama las dos notas que se oyen en la canción. Haz click en una tarjeta para ver el intervalo en el reloj.")}
					</p>
					<div className="structure-grid">
						{intervalInfo.map((info, semitones) => (
							<div
								key={semitones}
								className={`structure-card is-${info.category} ${selectableCardClass(semitones === intervalSelection)}`}
								{...selectableCardProps(semitones === intervalSelection, () => selectFromCard(semitones))}
							>
								<h3>{t(intervalsNames[semitones])}</h3>
								<span className="structure-formula">
									{formatSemitones(t, semitones)} · {getNotesLabel(semitones)}
								</span>
								<span className="interval-tag">{t(categories[info.category].label)}</span>
								<p>{t(info.desc)}</p>
								<div className="interval-reference">
									<p>
										<strong>{t("Referencia:")}</strong> {intervalExamples[semitones].song}
									</p>
									<IntervalStaff
										noteNames={intervalExamples[semitones].notes}
										semitones={semitones}
										direction={intervalExamples[semitones].direction}
										firstOctave={intervalExamples[semitones].firstOctave}
										label={t("Notas del fragmento de {song}: {notes}", { song: intervalExamples[semitones].song, notes: intervalExamples[semitones].notes.join(" - ") })}
									/>
									<p className="interval-notes-caption">
										{t("Las dos primeras notas {by} son", { by: t(intervalExamples[semitones].by) })}{" "}
										<strong>{intervalExamples[semitones].notes.join(" → ")}</strong>
										{intervalExamples[semitones].direction < 0 ? ` ${t("(intervalo descendente)")}` : ""}: {t("este es el fragmento que suena como referencia.")}
									</p>
									<button
										type="button"
										className={`play-button example-play${openClip.semitones === semitones ? " is-playing" : ""}`}
										onClick={event => toggleClip(event, semitones)}
										onKeyDown={event => event.stopPropagation()}
									>
										<span className="play-icon" aria-hidden="true" />
										{openClip.semitones === semitones ? t("Cerrar fragmento") : t("Escuchar fragmento")}
									</button>
									{openClip.semitones === semitones && (
										<div className="clip-player" onClick={event => event.stopPropagation()}>
											<iframe
												key={openClip.run}
												src={getClipUrl(intervalExamples[semitones])}
												title={t("Fragmento de {song}", { song: intervalExamples[semitones].song })}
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

				<TopicQuiz title="Intervalos" questions={quizQuestions} octaveButton />
			</div>
		</section>
	);
};
export default Intervalos;
