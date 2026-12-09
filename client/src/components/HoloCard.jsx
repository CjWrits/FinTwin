export default function HoloCard({
  children,
  className = '',
  interactive = false,
  sweep = false,
  accent = 'cyan',
}) {
  const bracketColor =
    accent === 'emerald'
      ? 'border-emerald-400/70'
      : accent === 'amber'
        ? 'border-amber-400/70'
        : accent === 'rose'
          ? 'border-rose-400/70'
          : accent === 'violet'
            ? 'border-violet-400/70'
            : 'border-cyan-400/70';

  return (
    <div
      className={`holo-card rounded-2xl ${interactive ? 'holo-card-interactive' : ''} ${
        sweep ? 'holo-sweep overflow-hidden' : ''
      } ${className}`}
    >
      {/* Corner HUD targeting brackets */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 rounded-tl-xl ${bracketColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 rounded-tr-xl ${bracketColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 rounded-bl-xl ${bracketColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 rounded-br-xl ${bracketColor}`}
      />
      {children}
    </div>
  );
}
