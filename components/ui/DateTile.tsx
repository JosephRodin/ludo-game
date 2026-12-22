// Calendar-style tile (weekday over day number) for workshop cards. The date is
// already written out in the card text, so the tile is decorative. It flips in
// when its card scrolls into view and tilts on hover (see .date-tile in
// globals.css).
export default function DateTile({ weekday, day }: { weekday: string; day: string }) {
  return (
    <span className="date-tile" aria-hidden="true">
      <span className="date-tile-dow">{weekday}</span>
      <span className="date-tile-day">{day}</span>
    </span>
  )
}
