import FreeClock from "../components/FreeClock";
import ClockWrapper from "../components/ClockWrapper";
import { useStore } from "../store";
import "../styles/freeClock.css";
import "../styles/clock.css";

/**
 * Exploración libre: sección puramente exploratoria. El usuario toca los
 * puntos del reloj en el orden que quiera para dibujar su propia figura,
 * sin ningún tipo de evaluación ni reconocimiento automático de
 * intervalos/acordes/escalas (eso vive en el cuestionario de cada tema).
 */
const FreeExploration = () => {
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

	return (
		<section className="topic-page free-exploration">
			<ClockWrapper>
				<FreeClock notes={baseNotes}>

					<section className="controls">
						<label className="control-field">
							<span className="control-label">Raíz</span>
							<select name="musicNotes" id="music-notes" onChange={handleRootNote} value={baseNotes[0]}>
								{baseNotes.map(note => (
									<option key={note}>{note}</option>
								))}
							</select>
						</label>
						<label className="control-field">
							<span className="control-label">Alteración</span>
							<select name="accidentals" id="accidentals" onChange={handleAccidental} value={baseAccidental}>
								<option value="#/b">Enarmónicos (#/b)</option>
								<option value="#">Sostenidos (#)</option>
								<option value="b">Bemoles (b)</option>
							</select>
						</label>
					</section>
				</FreeClock>
			</ClockWrapper>

			<div className="topic-body">
			<section className="topic-content">
				<div className="topic-introduction">
					<h2>Exploración libre</h2>
					<p>
						Aquí puedes tocar los puntos del reloj cromático en el orden que quieras para ir dibujando tu propia
						figura, sin partir de ningún intervalo, acorde o escala predefinidos: selecciona cualquier nota, en
						cualquier orden, y arma las figuras que quieras a placer.
					</p>
					<p>
						Puedes tocar de nuevo una nota seleccionada para quitarla del recorrido, escuchar tu figura como
						arpegio o de forma simultánea, cambiar de octava, y reiniciar cuando quieras empezar de cero. También
						puedes usar el teclado del computador para tocar las notas, como si fuera un pequeño piano.
					</p>
				</div>
			</section>
			</div>
		</section>
	);
};

export default FreeExploration;
