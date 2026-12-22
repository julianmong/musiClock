/**
 * Texto de los botones de reproducción. En pantallas grandes se lee completo ("Melódico");
 * en el móvil solo se ve la inicial ("M", "A"; en inglés "M", "H") para que el botón sea pequeño.
 * El texto completo sigue disponible para lectores de pantalla.
 */
const PlayLabel = ({ text }) => (
	<span className="play-label">
		<span className="play-label-full">{text}</span>
		<span className="play-label-short" aria-hidden="true">
			{text.charAt(0).toUpperCase()}
		</span>
	</span>
);

export default PlayLabel;
