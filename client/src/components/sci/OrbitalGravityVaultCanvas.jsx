import { useEffect, useRef } from 'react';

/**
 * High-Energy 24/7 Keplerian Orbital Mechanics Canvas with Comet Trails & Solar Flares.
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
      const h = 192;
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
            color: ['#34d399', '#22d3ee', '#a78bfa', '#fbbf24', '#38bdf8'][idx % 5],
          }))
        : [
            { title: 'RESERVE_01', pct: 45, color: '#34d399' },
            { title: 'RESERVE_02', pct: 70, color: '#22d3ee' },
          ];

    let t = 0;
    const draw = () => {
      t += 0.022;
      const { w, h } = dims;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Gravity contour glow
      const gGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 110);
      gGrad.addColorStop(0, 'rgba(52, 211, 153, 0.45)');
      gGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.14)');
      gGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = gGrad;
      ctx.fillRect(0, 0, w, h);

      // Pulsing gravitational waves
      for (let g = 0; g < 3; g += 1) {
        const waveR = ((t * 28 + g * 32) % 96) + 14;
        ctx.beginPath();
        ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - waveR / 110) * 0.35})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Central Capital Star
      ctx.beginPath();
      ctx.arc(cx, cy, 12 + Math.sin(t * 3.5) * 2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 22;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Keplerian Elliptical Orbits + Comet Tails
      bodies.forEach((b, idx) => {
        const maxRx = Math.min(w * 0.42, 260);
        const rx = 64 + idx * ((maxRx - 64) / Math.max(1, bodies.length));
        const ry = 24 + idx * 13;

        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `${b.color}48`;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        const speed = 1.2 - idx * 0.18;
        const headTheta = t * speed + idx * 1.9;

        // Comet tail
        for (let k = 0; k < 10; k += 1) {
          const th = headTheta - k * 0.08;
          const tx = cx + Math.cos(th) * rx;
          const ty = cy + Math.sin(th) * ry;
          ctx.beginPath();
          ctx.arc(tx, ty, Math.max(1.2, 5.5 - k * 0.45), 0, Math.PI * 2);
          ctx.fillStyle = k === 0 ? '#ffffff' : b.color;
          ctx.globalAlpha = 1 - k * 0.095;
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        const bx = cx + Math.cos(headTheta) * rx;
        const by = cy + Math.sin(headTheta) * ry;
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText(`${b.title} (${b.pct}%)`, bx + 9, by + 3);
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
      className="w-full h-[192px] rounded-xl bg-slate-950/85 border border-emerald-400/30"
      aria-label="Keplerian savings vault orbital mechanics"
    />
  );
}
