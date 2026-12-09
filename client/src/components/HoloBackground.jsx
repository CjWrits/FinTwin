export default function HoloBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {/* Deep space base radial glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 15%, rgba(6, 182, 212, 0.14), transparent 42%), radial-gradient(circle at 82% 20%, rgba(139, 92, 246, 0.12), transparent 40%), radial-gradient(circle at 50% 90%, rgba(16, 185, 129, 0.1), transparent 45%)',
        }}
      />

      {/* Drifting holographic coordinate grid */}
      <div className="absolute inset-0 holo-grid-bg opacity-70" />

      {/* Subtle scanline texture */}
      <div className="absolute inset-0 holo-scanlines opacity-55" />

      {/* Distant rotating holographic radar arc top-right */}
      <div className="hidden lg:block absolute -top-32 -right-32 w-[460px] h-[460px] opacity-20">
        <div className="w-full h-full rounded-full border border-dashed border-cyan-400/50 animate-orbit-slow flex items-center justify-center">
          <div className="w-4/5 h-4/5 rounded-full border border-cyan-500/30 animate-orbit-reverse flex items-center justify-center">
            <div className="w-2/3 h-2/3 rounded-full border border-dotted border-emerald-400/40" />
          </div>
        </div>
      </div>
    </div>
  );
}
