export default function HoloCard({
  children,
  className = '',
  interactive = false,
  sweep = false,
  accent = 'cyan',
}) {
  const bracketColor =
    accent === 'emerald'
      ? 'border-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
      : accent === 'amber'
        ? 'border-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.7)]'
        : accent === 'rose'
          ? 'border-rose-300 shadow-[0_0_8px_rgba(251,113,133,0.7)]'
          : accent === 'violet'
            ? 'border-violet-300 shadow-[0_0_8px_rgba(167,139,250,0.7)]'
            : 'border-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.7)]';

  return (
    <div
      className={`holo-card rounded-2xl ${interactive ? 'holo-card-interactive' : ''} ${
        sweep ? 'holo-sweep overflow-hidden' : ''
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none bracket-pulse absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 rounded-tl-xl ${bracketColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none bracket-pulse absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 rounded-tr-xl ${bracketColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none bracket-pulse absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 rounded-bl-xl ${bracketColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none bracket-pulse absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 rounded-br-xl ${bracketColor}`}
      />
      {children}
    </div>
  );
}
