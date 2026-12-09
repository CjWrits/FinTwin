import { useEffect, useRef } from 'react';

/**
 * 3D Perspective Financial Digital Twin Hologram Projector:
 * Renders a parametric rotating 3D torus-knot / geodesic core + 3 inclined
 * telemetry orbital rings with moving vector satellites driven by live metrics.
 */
export default function QuantumTwinCore3D({
  budgetUsedPct = 0,
  savingsProgressPct = 0,
  healthy = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 210;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;

    // Parametric 3D Torus mesh points
    const uSteps = 22;
    const vSteps = 10;
    const R = 42;
    const r = 13;
    const torusPts = [];
    for (let i = 0; i < uSteps; i += 1) {
      const u = (i / uSteps) * Math.PI * 2;
      for (let j = 0; j < vSteps; j += 1) {
        const v = (j / vSteps) * Math.PI * 2;
        torusPts.push({
          x: (R + r * Math.cos(v)) * Math.cos(u),
          y: (R + r * Math.cos(v)) * Math.sin(u),
          z: r * Math.sin(v),
          uIdx: i,
          vIdx: j,
        });
      }
    }

    let t = 0;
    const draw = () => {
      t += 0.018;
      ctx.clearRect(0, 0, size, size);

      // Subtle holographic projector radial floor glow
      const floorGrad = ctx.createRadialGradient(cx, cy + 56, 4, cx, cy + 56, 68);
      floorGrad.addColorStop(0, healthy ? 'rgba(34, 211, 238, 0.28)' : 'rgba(251, 113, 133, 0.28)');
      floorGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, 0, size, size);

      // Rotate torus around X and Y
      const ax = 0.65 + Math.sin(t * 0.6) * 0.2;
      const ay = t * 0.85;
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);

      const proj = torusPts.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const scale = 190 / (190 - z2);
        return {
          sx: cx + x1 * scale,
          sy: cy + y2 * scale,
          z: z2,
        };
      });

      // Draw torus meridian + latitude wireframe lines
      ctx.lineWidth = 0.85;
      for (let i = 0; i < uSteps; i += 1) {
        for (let j = 0; j < vSteps; j += 1) {
          const idx = i * vSteps + j;
          const nextU = ((i + 1) % uSteps) * vSteps + j;
          const nextV = i * vSteps + ((j + 1) % vSteps);
          const a = proj[idx];
          const b = proj[nextU];
          const c = proj[nextV];

          const alphaU = Math.max(0.08, (a.z + 30) / 90);
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.strokeStyle = healthy
            ? `rgba(34, 211, 238, ${Math.min(0.65, alphaU).toFixed(2)})`
            : `rgba(251, 113, 133, ${Math.min(0.65, alphaU).toFixed(2)})`;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(c.sx, c.sy);
          ctx.strokeStyle = `rgba(52, 211, 153, ${(alphaU * 0.45).toFixed(2)})`;
          ctx.stroke();
        }
      }

      // 3 Inclined Keplerian Telemetry Rings + Orbiting Satellites
      const rings = [
        { rx: 84, ry: 28, tilt: -0.35, speed: 1.4, color: '#22d3ee', label: `B:${budgetUsedPct}%` },
        { rx: 76, ry: 24, tilt: 0.52, speed: -1.1, color: '#34d399', label: `S:${savingsProgressPct}%` },
        { rx: 92, ry: 18, tilt: 0.08, speed: 0.75, color: '#a78bfa', label: 'TWIN' },
      ];

      rings.forEach((ring, rIdx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ring.tilt);

        // Ellipse path
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `${ring.color}55`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Orbiting satellite node
        const theta = t * ring.speed + rIdx * 2.1;
        const sx = Math.cos(theta) * ring.rx;
        const sy = Math.sin(theta) * ring.ry;

        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = ring.color;
        ctx.shadowColor = ring.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.restore();
      });

      // Central Quantum Core Nucleus
      const corePulse = 7 + Math.sin(t * 3) * 1.8;
      const coreGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, corePulse * 2.4);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.35, healthy ? '#22d3ee' : '#fb7185');
      coreGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, corePulse * 2.4, 0, Math.PI * 2);
      ctx.fill();

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(animId);
  }, [budgetUsedPct, savingsProgressPct, healthy]);

  return (
    <div className="relative flex flex-col items-center justify-center shrink-0">
      <canvas
        ref={canvasRef}
        className="w-[210px] h-[210px]"
        aria-label="3D Holographic Financial Digital Twin Core"
      />
      <div className="mt-1 flex items-center gap-3 font-mono-tech text-[10px] uppercase tracking-widest text-cyan-300/85">
        <span>Φ_CORE: 3D-TORUS</span>
        <span className="text-emerald-300">SYNC: 60Hz</span>
      </div>
    </div>
  );
}
