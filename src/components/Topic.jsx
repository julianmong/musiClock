import { Link } from "react-router-dom";
import "../styles/topic.css";
const Topic = ({ topic, index = 0 }) => {
	let pathToTopic = topic.path || topic.title.toLowerCase();
	return (
		<Link className="topic" to={`${pathToTopic}`}>
			<span className="topic-session">{topic.label || `Session #${String(index + 1).padStart(2, "0")}`}</span>
			<div>
				<h3>{topic.title}</h3>
				<p>{topic.subtitle}</p>
			</div>
		</Link>
	);
};
export default Topic;
