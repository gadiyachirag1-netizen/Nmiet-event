type Props = {
  value: number;
  count?: number;
};

export function Stars({ value, count }: Props) {
  const rounded = Math.round(value * 10) / 10;
  const full = Math.floor(rounded);
  const hasHalf = rounded - full >= 0.5;

  return (
    <span className="starRow" title={`${rounded} / 5`}>
      {Array.from({ length: 5 }).map((_, idx) => {
        const i = idx + 1;
        const filled = i <= full || (i === full + 1 && hasHalf);
        return <span key={i}>{filled ? '★' : '☆'}</span>;
      })}
      <span className="muted" style={{ marginLeft: 6, fontSize: 12 }}>
        {rounded.toFixed(1)}{count != null ? ` (${count})` : ''}
      </span>
    </span>
  );
}
