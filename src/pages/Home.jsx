import Clock from "../components/Clock";
import { Link } from "react-router-dom";
import logo from "../assets/chromaclock.png";
import "../styles/home.css";
import { useStore } from "../store";
import { makeScale } from "../utils/musicFunctions";
import { drawAScale } from "../utils/polygonsFunctions";
import { useT } from "../i18n/I18nProvider";
const Home = () => {
	const t = useT();
	const baseNotes = useStore(store => store.baseNotes);
	const baseAccidental = useStore(store => store.baseAccidental);
	const newMajorScale = makeScale(baseNotes[0], baseAccidental, "major");
	const newPolygonScale = drawAScale("major");
	return (
		<div className="Home">
			<Clock
				polygon={newPolygonScale}
				notesAvailable={newMajorScale}
				showHarmonic={false}
				closeMelodicWithOctave
				stickers="notation"
			/>

			<section className="intro-section">
				<h1>Chromaclock</h1>
				<Link className="start-icon" to="/learn" aria-label={t("Entrar a Chromaclock: haz clic para comenzar")} title={t("Haz clic para comenzar")}>
					<img className="start-icon-img" src={logo} alt="" />
					<span className="start-ripple" aria-hidden="true" />
					<svg className="start-hand" viewBox="0 0 64 72" aria-hidden="true" focusable="false">
						{/* mano señalando con el índice */}
						<path d="M24 6c-3.4 0-6 2.6-6 6v26l-5.2-4.2c-2.4-1.9-5.9-1.5-7.6.9-1.6 2.3-1.2 4.9.6 6.6l16 15.5C24.6 61.6 28 64 32 64h12c7.7 0 13-5.2 13-13V36c0-3-2.4-5.4-5.4-5.4-1 0-1.9.3-2.7.8-.6-2.4-2.7-4.2-5.3-4.2-1.3 0-2.5.5-3.4 1.2-.8-2-2.7-3.4-5-3.4-.8 0-1.5.2-2.2.5V12c0-3.4-2.6-6-6-6Z" className="start-hand-shape" />
					</svg>
				</Link>
			</section>
		</div>
	);
};
export default Home;
