import Clock from "../components/Clock";
import { useState } from "react";
import { useT } from "../i18n/I18nProvider";
import { useStore } from "../store";
import { makeChord, getIntervalShortLabel } from "../utils/musicFunctions";
import { drawAChord } from "../utils/polygonsFunctions";
import { chords, chordNames } from "../constants/constants";
import { chordFormulas, chordSymbols } from "../constants/structures";
import StructureReadout from "../components/StructureReadout";
import { selectableCardProps, selectableCardClass } from "../utils/selectableCard";
import ClockWrapper from "../components/ClockWrapper";
import TopicQuiz from "../components/TopicQuiz";
import "../styles/cards/structure-card.css";

const chordDescriptions = {
	"major":
		"Tríada. Fórmula: 1 3 5. Apila una tercera mayor (4 semitonos) y una menor (3). Cualidad mayor.",
	"minor":
		"Tríada. Fórmula: 1 ♭3 5. Apila una tercera menor (3 semitonos) y una mayor (4). Cualidad menor.",
	"major6":
		"Estructura de 3 notas. Fórmula: 1 3 6, sin quinta. Intervalos entre notas: 4 y 5 semitonos. Reúne las notas de la tríada menor del grado 6 en primera inversión (p. ej. C-E-A = Am/C).",
	"sus2":
		"Tríada suspendida. Fórmula: 1 2 5. Sustituye la tercera por una segunda mayor (2 y 5 semitonos entre notas). Sin tercera, no define cualidad mayor ni menor. Tiene las mismas notas que el sus4 construido sobre su quinta (C-D-G = Gsus4).",
	"sus4":
		"Tríada suspendida. Fórmula: 1 4 5. Sustituye la tercera por una cuarta justa (5 y 2 semitonos entre notas). Sin tercera, no define cualidad mayor ni menor.",
	"sus4sus2":
		"Estructura de 4 notas. Fórmula: 1 2 4 5, sin tercera. Intervalos entre notas: 2, 3 y 2 semitonos.",
	"diminished":
		"Tríada. Fórmula: 1 ♭3 ♭5. Apila dos terceras menores (3 + 3 semitonos). Contiene un tritono (6 semitonos) entre la raíz y la quinta. Cualidad disminuida.",
	"augmented":
		"Tríada. Fórmula: 1 3 ♯5. Apila dos terceras mayores (4 + 4 semitonos). Divide la octava en 3 partes iguales: solo tiene 4 transposiciones distintas.",
	"major7":
		"Acorde de 4 notas. Fórmula: 1 3 5 7. Apila 4 + 3 + 4 semitonos: tríada mayor sobre la raíz y tríada menor sobre la tercera. La séptima es mayor (11 semitonos).",
	"dominant7":
		"Acorde de 4 notas. Fórmula: 1 3 5 ♭7. Apila 4 + 3 + 3 semitonos. Contiene un tritono (6 semitonos) entre la tercera y la séptima. Función de dominante (V7).",
	"minor7":
		"Acorde de 4 notas. Fórmula: 1 ♭3 5 ♭7. Apila 3 + 4 + 3 semitonos: tríada menor con séptima menor (10 semitonos).",
	"minor7b5":
		"Acorde de 4 notas (semidisminuido). Fórmula: 1 ♭3 ♭5 ♭7. Apila 3 + 3 + 4 semitonos. Es el acorde del grado 7 de la escala mayor y del grado 2 de la menor.",
	"diminished7":
		"Acorde de 4 notas. Fórmula: 1 ♭3 ♭5 ♭♭7. Apila tres terceras menores (3 + 3 + 3 semitonos). Divide la octava en 4 partes iguales: solo tiene 3 transposiciones distintas.",
	"augmented-maj7":
		"Acorde de 4 notas. Fórmula: 1 3 ♯5 7. Apila 4 + 4 + 3 semitonos: tríada aumentada con séptima mayor (11 semitonos).",
	"augmented7":
		"Acorde de 4 notas. Fórmula: 1 3 ♯5 ♭7. Apila 4 + 4 + 2 semitonos: tríada aumentada con séptima menor (10 semitonos). Todas sus notas pertenecen a una escala de tonos enteros.",
};

const chordOrder = [
	"major",
	"minor",
	"major6",
	"sus2",
	"sus4",
	"sus4sus2",
	"diminished",
	"augmented",
	"major7",
	"dominant7",
	"minor7",
	"minor7b5",
	"diminished7",
	"augmented-maj7",
	"augmented7",
];

// chords/chordNames en constants.js usan la llave "augmentedMaj7" (camelCase),
// mientras que el <select> y el switch de makeChord usan "augmented-maj7".
function normalizeChordKey(key) {
	return key === "augmented-maj7" ? "augmentedMaj7" : key;
}
function getChordIndices(key) {
	return chords[normalizeChordKey(key)];
}
function getChordNotes(key, notes) {
	return getChordIndices(key)
		.map(index => notes[index])
		.join(" - ");
}
function getChordName(key) {
	return chordNames[normalizeChordKey(key)];
}

function buildQuizQuestions(t) {
	return chordOrder.map(key => {
		const indices = getChordIndices(key);
		return {
			prompt: t('Construye el "{name}" a partir de la raíz (la nota naranja).', { name: t(getChordName(key)) }),
			answerIndices: indices,
			explanation: `${t("Fórmula")}: ${indices.map(index => t(getIntervalShortLabel(index))).join(" · ")}`,
		};
	});
}

const Acordes = () => {
	const t = useT();
	const quizQuestions = buildQuizQuestions(t);
	const baseNotes = useStore(store => store.baseNotes);
	const baseAccidental = useStore(store => store.baseAccidental);
	const [selectedChord, setSelectedChord] = useState("major");
	const newChord = makeChord(baseNotes[0], baseAccidental, selectedChord);
	const newPolygonChord = drawAChord(selectedChord);
	const [openSignal, setOpenSignal] = useState(0);
	function handleSelectedChord(e) {
		setSelectedChord(e.target.value);
	}
	// Al elegir una tarjeta se muestra esa estructura en el reloj (y en móvil se abre el panel).
	function selectFromCard(key) {
		setSelectedChord(key);
		setOpenSignal(count => count + 1);
	}

	return (
		<section className="topic-page chords">
			<ClockWrapper openSignal={openSignal}>
				<Clock polygon={newPolygonChord} notesAvailable={newChord}
					selector={<select aria-label={t("Acorde")} name="scale" id="scale" onChange={handleSelectedChord} value={selectedChord}>
							{chordOrder.map(key => (
								<option key={key} value={key}>
									{t(getChordName(key))}
								</option>
							))}
						</select>}
				>
					<StructureReadout
						rows={[
							{ label: t("Acorde"), value: `${baseNotes[0]}${chordSymbols[selectedChord]}` },
							{ label: t("Notas"), value: getChordNotes(selectedChord, baseNotes) },
							{ label: t("Fórmula"), value: chordFormulas[selectedChord].join(" · ") },
							{
								label: t("Intervalos"),
								value: getChordIndices(selectedChord)
									.map(index => t(getIntervalShortLabel(index)))
									.join(" · "),
							},
						]}
					/>
				</Clock>
			</ClockWrapper>
			<div className="topic-body">
			<div className="topic-content">
				<div className="topic-introduction">
					<h2>{t("Acordes")}</h2>
					<p>
						{t("Un acorde es la combinación de tres o más notas que suenan simultáneamente. Todos los acordes se construyen apilando intervalos sobre una nota fundamental, así que si ya conoces los intervalos, puedes pensar cada acorde como una receta hecha con ellos. Los acordes de tres notas se llaman tríadas, y si les añadimos una cuarta nota (casi siempre una séptima) obtenemos acordes de cuatro notas o «acordes con séptima».")}
					</p>
					<p>
						{t("A continuación tienes las 15 estructuras que puedes construir y escuchar en el reloj cromático de esta sección, con su fórmula de intervalos (medida siempre desde la fundamental), su fórmula de grados y sus datos estructurales. Haz click en una tarjeta para ver esa estructura en el reloj.")}
					</p>
				</div>
				<div className="structure-grid">
					{chordOrder.map(key => (
						<div
							key={key}
							className={`structure-card ${selectableCardClass(key === selectedChord)}`}
							{...selectableCardProps(key === selectedChord, () => selectFromCard(key))}
						>
							<h3>{t(getChordName(key))}</h3>
							<span className="structure-formula">
								{getChordIndices(key)
									.map(index => t(getIntervalShortLabel(index)))
									.join(" · ")}
							</span>
							<span className="structure-notes">
								<strong>{t("Notas")}:</strong> {getChordNotes(key, baseNotes)}
							</span>
							<p>{t(chordDescriptions[key])}</p>
						</div>
					))}
				</div>
			</div>
			<TopicQuiz title="Acordes" questions={quizQuestions} />
			</div>
		</section>
	);
};
export default Acordes;
