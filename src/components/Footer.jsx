import { Link } from "react-router-dom";
import "../styles/footer.css";
export const Footer = () => {
	return (
		<footer className="footer">
			<p>coded by <a href="https://www.linkedin.com/in/brayan-julian-monroy-gonzalez-desarrollador-de-videojuegos/" target="_blank">Julian Monroy 2026</a></p>
			<p className="footer-support">
				<Link to="/apoyar">♥ Apoya Chromaclock</Link>
			</p>
		</footer>
	);
};
