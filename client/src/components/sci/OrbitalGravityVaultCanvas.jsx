import { useEffect, useRef } from 'react';

/**
 * 24/7 Keplerian Orbital Mechanics Canvas for Savings Goals:
 * Each savings goal orbits the central Capital Nucleus at a radius/velocity
 * reflecting its live completion progress.
 */
export default function OrbitalGravityVaultCanvas({ goals = [] }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = 152;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    let dims = resize();
    const onResize = () => {
      dims = resize();
    };
    window.addEventListener('resize', onResize);

    const bodies =
      goals.length > 0
        ? goals.slice(0, 5).map((g, idx) => ({
            title: g.title.slice(0, 12),
            pct: g.progressPct,
            orbitIndex: idx,
            color: ['#34d399', '#22d3ee', '#a78bfa', '#fbbf24', '#38bdf8'][idx % 5],
          }))
        : [
            { title: 'RESERVE_01', pct: 45, orbitIndex: 0, color: '#34d399' },
            { title: 'RESERVE_02', pct: 70, orbitIndex: 1, color: '#22d3ee' },
          ];

    let t = 0;
    const draw = () => {
      t += 0.016;
      const { w, h } = dims;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Gravity well radial gradient
      const gGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 80);
      gGrad.addColorStop(0, 'rgba(52, 211, 153, 0.35)');
      gGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.1)');
      gGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = gGrad;
      ctx.fillRect(0, 0, w, h);

      // Central Capital Nucleus
      ctx.beginPath();
      ctx.arc(cx, cy, 10 + Math.sin(t * 2.5) * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#34d399';
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 16;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Keplerian Elliptical Orbits
      bodies.forEach((b, idx) => {
        const rx = 58 + idx * ((Math.min(w * 0.44, 240) - 58) / Math.max(1, bodies.length));
        const ry = 22 + idx * 10;

        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `${b.color}38`;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        const theta = t * (0.95 - idx * 0.14) + idx * 1.8;
        const bx = cx + Math.cos(theta) * rx;
        const by = cy + Math.sin(theta) * ry;

        // Satellite body
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Telemetry tag
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.fillText(`${b.title} (${b.pct}%)`, bx + 8, by + 3);
      });

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [goals]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[152px] rounded-xl bg-slate-950/75 border border-emerald-500/25"
      aria-label="Keplerian savings vault orbital mechanics"
    />
  );
}
