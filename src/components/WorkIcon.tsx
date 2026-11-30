// Iconos de app para los botones de los proyectos: cada uno cuenta lo que hace su web y se anima
// al pasar el ratón o cuando está abierto (vapor del arroz, tijeras, torno, muñeco, la C del estudio).

export function WorkIcon({ id }: { id: string }) {
  switch (id) {
    case 'sal':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
          <path className="wi-steam wi-steam--1" d="M15 15c-2-2.5 2-4 0-7" />
          <path className="wi-steam wi-steam--2" d="M20 14c-2-2.5 2-4 0-7" />
          <path className="wi-steam wi-steam--3" d="M25 15c-2-2.5 2-4 0-7" />
          <path className="wi-line" d="M7 22h26" />
          <path className="wi-fill" d="M8.5 22h23a11.5 6 0 0 1-23 0Z" />
          <path className="wi-line" d="M3 21.5h4M33 21.5h4" />
        </svg>
      )
    case 'nueve':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
          <g className="wi-blade wi-blade--a">
            <path className="wi-line" d="M20 21 31 8" />
            <circle className="wi-line" cx="13" cy="29" r="4" />
            <path className="wi-line" d="M16 26l4-5" />
          </g>
          <g className="wi-blade wi-blade--b">
            <path className="wi-line" d="M20 21 9 8" />
            <circle className="wi-line" cx="27" cy="29" r="4" />
            <path className="wi-line" d="M24 26l-4-5" />
          </g>
          <circle className="wi-fill" cx="20" cy="21" r="1.6" />
        </svg>
      )
    case 'lumbre':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
          <g className="wi-pot">
            <path className="wi-fill" d="M16 8h8v4.5c0 1.5 6.5 4 6.5 11a10.5 9 0 0 1-21 0c0-7 6.5-9.5 6.5-11Z" />
            <path className="wi-groove" d="M10.5 25h19" />
          </g>
          <path className="wi-line" d="M8 35h24" />
        </svg>
      )
    case 'munecos':
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
          <g className="wi-bot">
            <path className="wi-line" d="M20 6v3" />
            <circle className="wi-fill" cx="20" cy="5" r="1.6" />
            <rect className="wi-line" x="13" y="9" width="14" height="11" rx="5" />
            <circle className="wi-eye" cx="17.5" cy="14.5" r="1.6" />
            <circle className="wi-eye" cx="22.5" cy="14.5" r="1.6" />
            <path className="wi-line" d="M16 21h8v7h-8zM17 28l-2 5M23 28l2 5M16 23l-4 3M24 23l4 3" />
          </g>
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
          <path className="wi-ring" d="M28.7 11.3A12.3 12.3 0 1 0 29.6 28" />
          <g className="wi-orbit">
            <circle className="wi-fill" cx="31" cy="15" r="2.4" />
          </g>
        </svg>
      )
  }
}
