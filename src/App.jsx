import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "./App.css";
import { Home, RoadMap, Intervals, Scales, Chords, FreeExploration, ScaleChordRelation, Support, References, Sessions } from "./pages";
import Navbar from "./components/Navbar";
import { Footer } from "./components/Footer";
import SupportBanner from "./components/SupportBanner";
import NotationCard from "./components/NotationCard";
import "./styles/wide.css";
const App = () => {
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
				<SupportBanner />
			</div>
		</Router>
	);
};
export default App;
