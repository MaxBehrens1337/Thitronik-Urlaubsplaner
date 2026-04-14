export function StatusBadge({ color, text }) {
  return <span className={`badge badge-${color}`}>{text}</span>;
}
