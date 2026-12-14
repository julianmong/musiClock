import Clock from "../components/Clock";
import { useState } from "react";
import { useStore } from "../store";
import { makeChord, getIntervalShortLabel } from "../utils/musicFunctions";
import { drawAChord } from "../utils/polygonsFunctions";
import { chords, chordNames } from "../constants/constants";
import { selectableCardProps, selectableCardClass } from "../utils/selectableCard";
import ClockWrapper from "../components/ClockWrapper";
import TopicQuiz from "../components/TopicQuiz";
import "../styles/cards/structure-card.css";

const chordDescriptions = {
	major:
		"El acorde más estable y reconocible de la música occidental: fundamental, 3ª mayor y 5ª justa. Suena brillante y resuelto, y es la base de la tonalidad mayor.",
	minor:
		"Cambia la 3ª mayor del acorde mayor por una 3ª menor. El resultado es un color más oscuro o melancólico, aunque sigue siendo un acorde estable.",
	major6:
		"Sustituye la 5ª por una 6ª mayor sobre la fundamental y la 3ª mayor. Tiene un color dulce y ligeramente ambiguo, muy usado en jazz y en finales de canciones tradicionales.",
	sus2: "«Sus» viene de suspendido: se reemplaza la 3ª por una 2ª mayor, así que el acorde queda sin definir si es mayor o menor. Suena abierto y en suspenso, típicamente pidiendo resolución.",
	sus4: "Igual que el sus2 pero reemplazando la 3ª por una 4ª justa. Genera más tensión que el sus2 y normalmente resuelve bajando medio o un tono hasta la 3ª.",
	sus4sus2:
		"Combina las dos suspensiones anteriores: fundamental, 2ª mayor, 4ª justa y 5ª justa, sin ninguna 3ª. Es el más abierto y ambiguo de los sus, muy usado en texturas de guitarra en rock y pop.",
	diminished:
		"Apila dos terceras menores: fundamental, 3ª menor y 5ª disminuida (el tritono). Es un acorde muy inestable, habitual como acorde de paso antes de resolver a otro más estable.",
	augmented:
		"Apila dos terceras mayores: fundamental, 3ª mayor y 5ª aumentada. Al estar formado por intervalos iguales es un acorde simétrico, con un color tenso y flotante.",
	major7:
		"Un acorde mayor con una 7ª mayor añadida. Suena suave y «soñador», muy característico del jazz, la bossa nova y las baladas.",
	dominant7:
		"Un acorde mayor con una 7ª menor añadida. Genera tensión que pide resolver hacia la tónica: es el acorde de función dominante (V7) y la base armónica del blues.",
	minor7:
		"Un acorde menor con una 7ª menor añadida. Mantiene el color melancólico del acorde menor pero suaviza su estabilidad; es muy usado en jazz, funk y soul.",
	minor7b5:
		"También llamado semidisminuido: 3ª menor, 5ª disminuida y 7ª menor. Es tenso, aunque menos inestable que el disminuido con séptima, y aparece con frecuencia como acorde ii en progresiones menores (ii–V–i).",
	diminished7:
		"Apila terceras menores de forma simétrica: fundamental, 3ª menor, 5ª disminuida y 7ª disminuida. Es el acorde más inestable de esta lista y funciona muy bien como acorde de paso cromático.",
	"augmented-maj7":
		"Un acorde aumentado con una 7ª mayor añadida. Es disonante y muy poco frecuente, con un color denso y colorido propio del jazz moderno y el impresionismo.",
	augmented7:
		"Un acorde aumentado con una 7ª menor añadida. Funciona como un dominante alterado (con la 5ª subida), generando una fuerte tensión hacia la resolución.",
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

const chordQuizQuestions = chordOrder.map(key => {
	const indices = getChordIndices(key);
	return {
		prompt: `Construye el "${getChordName(key)}" a partir de la raíz (la nota amarilla).`,
		answerIndices: indices,
		explanation: `Fórmula: ${indices.map(index => getIntervalShortLabel(index)).join(" · ")}`,
	};
});

const Acordes = () => {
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
				<Clock polygon={newPolygonChord} notesAvailable={newChord}>
					<div className="controls">
						<select name="scale" id="scale" onChange={handleSelectedChord} value={selectedChord}>
							<option value="major">Acorde mayor</option>
							<option value="minor">Acorde menor</option>
							<option value="major6">Acorde mayor 6</option>
							<option value="sus2">Acorde sus2</option>
							<option value="sus4">Acorde sus4</option>
							<option value="sus4sus2">Acorde sus4 sus2</option>
							<option value="diminished">Acorde disminuido</option>
							<option value="augmented">Acorde aumentado</option>
							<option value="major7">Acorde maj7</option>
							<option value="dominant7">Acorde dominante7</option>
							<option value="minor7">Acorde menor7</option>
							<option value="minor7b5">Acorde menor7 bemol5</option>
							<option value="diminished7">Acorde disminuido7</option>
							<option value="augmented-maj7">Acorde aumentado maj7</option>
							<option value="augmented7">Acorde aumentado7</option>
						</select>
					</div>
				</Clock>
			</ClockWrapper>
			<div className="topic-body">
			<div className="topic-content">
				<div className="topic-introduction">
					<h2>Acordes</h2>
					<p>
						Un acorde es la combinación de tres o más notas que suenan simultáneamente. Todos los acordes se
						construyen apilando intervalos sobre una nota fundamental, así que si ya conoces los intervalos,
						puedes pensar cada acorde como una receta hecha con ellos. Los acordes de tres notas se llaman
						tríadas, y si les añadimos una cuarta nota (casi siempre una séptima) obtenemos acordes de cuatro
						notas o «acordes con séptima».
					</p>
					<p>
						A continuación tienes las 15 estructuras que puedes construir y escuchar en el reloj cromático de
						esta sección, con la fórmula de intervalos (medida siempre desde la fundamental) y una breve
						descripción de su sonoridad y su uso más habitual. Haz click en una tarjeta para ver esa
						estructura en el reloj.
					</p>
				</div>
				<div className="structure-grid">
					{chordOrder.map(key => (
						<div
							key={key}
							className={`structure-card ${selectableCardClass(key === selectedChord)}`}
							{...selectableCardProps(key === selectedChord, () => selectFromCard(key))}
						>
							<h3>{getChordName(key)}</h3>
							<span className="structure-formula">
								{getChordIndices(key)
									.map(index => getIntervalShortLabel(index))
									.join(" · ")}
							</span>
							<span className="structure-notes">
								<strong>Notas:</strong> {getChordNotes(key, baseNotes)}
							</span>
							<p>{chordDescriptions[key]}</p>
						</div>
					))}
				</div>
			</div>
			<TopicQuiz title="Acordes" questions={chordQuizQuestions} />
			</div>
		</section>
	);
};
export default Acordes;
