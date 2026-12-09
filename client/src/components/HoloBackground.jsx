import { useEffect, useRef } from 'react';

/**
 * Continuous 24/7 60fps holographic neural particle field + drifting grid + orbital radar.
 */
export default function HoloBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(55, Math.max(26, Math.floor((width * height) / 28000)));
    const nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: -0.25 - Math.random() * 0.45,
      r: 1.3 + Math.random() * 1.8,
      hue: i % 3 === 0 ? '52, 211, 153' : i % 3 === 1 ? '34, 211, 238' : '167, 139, 250',
      phase: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const render = () => {
      tick += 0.025;
      ctx.clearRect(0, 0, width, height);

      // Update & draw glowing particles
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.y < -12) {
          n.y = height + 12;
          n.x = Math.random() * width;
        }
        if (n.x < -12) n.x = width + 12;
        if (n.x > width + 12) n.x = -12;

        const alpha = 0.45 + 0.35 * Math.sin(tick + n.phase);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.hue}, ${alpha.toFixed(2)})`;
        ctx.fill();

        // Neural filament links
        for (let j = i + 1; j < nodes.length; j += 1) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 15000) {
            const linkAlpha = (1 - distSq / 15000) * 0.16;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(34, 211, 238, ${linkAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {/* Nebula gradients */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 16% 18%, rgba(6, 182, 212, 0.16), transparent 44%), radial-gradient(circle at 84% 20%, rgba(139, 92, 246, 0.14), transparent 42%), radial-gradient(circle at 50% 92%, rgba(16, 185, 129, 0.12), transparent 46%)',
        }}
      />

      {/* Drifting holographic grid */}
      <div className="absolute inset-0 holo-grid-bg opacity-80" />

      {/* Live 60fps Neural Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-85" />

      {/* Scanline overlay */}
      <div className="absolute inset-0 holo-scanlines opacity-55" />

      {/* Sweeping vertical holographic horizon beam */}
      <div
        className="absolute inset-x-0 h-28 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, transparent, rgba(34, 211, 238, 0.08), transparent)',
          animation: 'holoScan 8s linear infinite',
        }}
      />

      {/* Rotating orbital HUD rings top-right */}
      <div className="hidden lg:block absolute -top-28 -right-28 w-[440px] h-[440px] opacity-25">
        <div className="w-full h-full rounded-full border border-dashed border-cyan-400/60 animate-orbit-slow flex items-center justify-center">
          <div className="w-4/5 h-4/5 rounded-full border border-cyan-500/40 animate-orbit-reverse flex items-center justify-center">
            <div className="w-2/3 h-2/3 rounded-full border border-dotted border-emerald-400/50 animate-orbit-fast" />
          </div>
        </div>
      </div>
    </div>
  );
}
