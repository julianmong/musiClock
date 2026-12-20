import FreeClock from "../components/FreeClock";
import ClockWrapper from "../components/ClockWrapper";
import { useStore } from "../store";
import "../styles/freeClock.css";
import "../styles/clock.css";
import { useT } from "../i18n/I18nProvider";

/**
 * Exploración libre: sección puramente exploratoria. El usuario toca los
 * puntos del reloj en el orden que quiera para dibujar su propia figura,
 * sin ningún tipo de evaluación ni reconocimiento automático de
 * intervalos/acordes/escalas (eso vive en el cuestionario de cada tema).
 */
const FreeExploration = () => {
	const t = useT();
	const baseNotes = useStore(store => store.baseNotes);

	return (
		<section className="topic-page free-exploration">
			<ClockWrapper>
				<FreeClock notes={baseNotes} />
			</ClockWrapper>

			<div className="topic-body">
			<section className="topic-content">
				<div className="topic-introduction">
					<h2>{t("Exploración libre")}</h2>
					<p>
						{t("Aquí puedes tocar los puntos del reloj cromático en el orden que quieras para ir dibujando tu propia figura, sin partir de ningún intervalo, acorde o escala predefinidos: selecciona cualquier nota, en cualquier orden, y arma las figuras que quieras a placer.")}
					</p>
					<p>
						{t("Puedes tocar de nuevo una nota seleccionada para quitarla del recorrido, escuchar tu figura como arpegio o de forma simultánea, cambiar de octava, y reiniciar cuando quieras empezar de cero. También puedes usar el teclado del computador para tocar las notas, como si fuera un pequeño piano.")}
					</p>
				</div>
			</section>
			</div>
		</section>
	);
};

export default FreeExploration;
