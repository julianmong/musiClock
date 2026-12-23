import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import "./App.css";
import { Home, RoadMap, Intervals, Scales, Chords, FreeExploration, ScaleChordRelation, Support, References, Sessions } from "./pages";
import Navbar from "./components/Navbar";
import { Footer } from "./components/Footer";
import SupportBanner from "./components/SupportBanner";
import NotationCard from "./components/NotationCard";
import "./styles/wide.css";
import "./styles/mobileTool.css";
import { useEffect, useRef, useState } from "react";
import logo from "./assets/chromaclock.png";
import "./styles/transition.css";

/**
 * Transición entre páginas: al cambiar de ruta un círculo de color cubre la pantalla y se cierra
 * (como un iris) dejando ver la página nueva. Desde el inicio, la animación del logo ya hace de transición.
 */
const RouteTransition = () => {
	const { pathname } = useLocation();
	const previous = useRef(pathname);
	const [run, setRun] = useState(0);
	useEffect(() => {
		if (previous.current === pathname) return undefined;
		previous.current = pathname;
		window.scrollTo(0, 0);
		if (document.querySelector(".home-veil")) return undefined;
		setRun(n => n + 1);
		const id = setTimeout(() => setRun(0), 950);
		return () => clearTimeout(id);
	}, [pathname]);
	if (!run) return null;
	return (
		<div className="route-veil" key={run} aria-hidden="true">
			<div className="route-veil-inner">
				<img src={logo} alt="" />
			</div>
		</div>
	);
};

const App = () => {
	// Al elegir una opción en un selector (escala, acorde, raíz, octava...) se le quita el foco:
	// si no, las teclas del piano (a, s, d...) harían que el selector cambie de opción por la búsqueda por letra.
	useEffect(() => {
		const blurSelect = event => {
			if (event.target instanceof HTMLSelectElement) event.target.blur();
		};
		document.addEventListener("change", blurSelect);
		return () => document.removeEventListener("change", blurSelect);
	}, []);

	return (
		<Router>
			<div className="App">
				<Navbar />
				<div className="inner-container">
					<Routes>
						<Route path="/" element={<Home />}></Route>
						<Route path="/learn" element={<RoadMap />}></Route>
						<Route path="/learn/intervalos" element={<Intervals />}></Route>
						<Route path="/learn/escalas" element={<Scales />}></Route>
						<Route path="/learn/acordes" element={<Chords />}></Route>
						<Route path="/learn/escala-acorde" element={<ScaleChordRelation />}></Route>
						<Route path="/learn/exploracion" element={<FreeExploration />}></Route>
						<Route path="/apoyar" element={<Support />}></Route>
						<Route path="/learn/referencias" element={<References />}></Route>
						<Route path="/sesiones" element={<Sessions />}></Route>
					</Routes>
				</div>
				<Footer />
				<NotationCard />
				<RouteTransition />
				<SupportBanner />
			</div>
		</Router>
	);
};
export default App;
