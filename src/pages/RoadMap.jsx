import { Topics } from "../components/Topics";

import "../styles/roadmap.css";
import { useT } from "../i18n/I18nProvider";
const RoadMap = () => {
	const t = useT();
	return (
		<section className="roadmap">
			<div className="roadmap-desc">
				<p>
					{t("Aquí encontrarás una herramienta visual que te ayudará a comprender los fundamentos de la teoría musical a través de figuras, las cuales surgen al dibujar estructuras musicales sobre el reloj cromático.")}
				</p>
			</div>
			<Topics />
		</section>
	);
};
export default RoadMap;
