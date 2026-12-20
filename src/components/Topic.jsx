import { Link } from "react-router-dom";
import "../styles/topic.css";
import { useT } from "../i18n/I18nProvider";
const Topic = ({ topic, index = 0 }) => {
	const t = useT();
	let pathToTopic = topic.path || topic.title.toLowerCase();
	return (
		<Link className="topic" to={`${pathToTopic}`}>
			<span className="topic-session">{topic.label ? t(topic.label) : t("Sesión #{n}", { n: String(index + 1).padStart(2, "0") })}</span>
			<div>
				<h3>{t(topic.title)}</h3>
				<p>{t(topic.subtitle)}</p>
			</div>
		</Link>
	);
};
export default Topic;
