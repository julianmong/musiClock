/**
 * Props para convertir una tarjeta en un "botón" accesible: responde al
 * click y al teclado (Enter / Espacio) y marca la tarjeta activa.
 */
export function selectableCardProps(isActive, onSelect) {
	return {
		role: "button",
		tabIndex: 0,
		"aria-pressed": isActive,
		onClick: onSelect,
		onKeyDown: event => {
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				onSelect();
			}
		},
	};
}

export const selectableCardClass = isActive => `is-selectable${isActive ? " is-active" : ""}`;
