import { topics } from "../constants/constants";
import Topic from "./Topic";
import "../styles/topics.css";
export const Topics = () => {
	return (
		<div className="topics">
			{topics.map((topic, index) => (
				<Topic key={topic.title} topic={topic} index={index} />
			))}
		</div>
	);
};
