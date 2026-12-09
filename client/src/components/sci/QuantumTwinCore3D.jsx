import { useEffect, useRef } from 'react';

/**
 * High-Energy J.A.R.V.I.S. 3D Quantum Hologram Reactor:
 * - Outer degree-ticked azimuth HUD ring with sweeping conic radar
 * - 3D Rotating Parametric Trefoil Knot + Geodesic Wireframe Core
 * - 3 Inclined Keplerian Orbital Rings with trailing luminous comets
 */
export default function QuantumTwinCore3D({
  budgetUsedPct = 0,
  savingsProgressPct = 0,
  healthy = true,
  size = 240,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const scaleFactor = size / 240;

    // 3D Parametric Trefoil Knot points (high-tech quantum topology)
    const knotCount = 120;
    const knotPts = Array.from({ length: knotCount }, (_, i) => {
      const p = (i / knotCount) * Math.PI * 2;
      return {
        x: (Math.sin(p) + 2 * Math.sin(2 * p)) * 13 * scaleFactor,
        y: (Math.cos(p) - 2 * Math.cos(2 * p)) * 13 * scaleFactor,
        z: -Math.sin(3 * p) * 18 * scaleFactor,
      };
    });

    // Inner Octahedral/Icosahedral Geodesic Cage
    const cagePts = [];
    const ringsLat = 5;
    const segLon = 10;
    for (let i = 1; i < ringsLat; i += 1) {
      const phi = (i / ringsLat) * Math.PI;
      for (let j = 0; j < segLon; j += 1) {
        const theta = (j / segLon) * Math.PI * 2;
        cagePts.push({
          x: Math.sin(phi) * Math.cos(theta) * 52 * scaleFactor,
          y: Math.cos(phi) * 52 * scaleFactor,
          z: Math.sin(phi) * Math.sin(theta) * 52 * scaleFactor,
        });
      }
    }

    let t = 0;
    const draw = () => {
      t += 0.026;
      ctx.clearRect(0, 0, size, size);

      const primary = healthy ? '#22d3ee' : '#fb7185';
      const secondary = '#34d399';
      const tertiary = '#a78bfa';

      // Holographic emitter base light cone
      const cone = ctx.createRadialGradient(cx, cy, 4, cx, cy, 112 * scaleFactor);
      cone.addColorStop(0, healthy ? 'rgba(34,211,238,0.28)' : 'rgba(251,113,133,0.3)');
      cone.addColorStop(0.55, 'rgba(139,92,246,0.09)');
      cone.addColorStop(1, 'transparent');
      ctx.fillStyle = cone;
      ctx.fillRect(0, 0, size, size);

      // 1. Outer Rotating Azimuth HUD Ring with Degree Ticks
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.4);
      const outerR = 108 * scaleFactor;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.strokeStyle = `${primary}55`;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let d = 0; d < 48; d += 1) {
        const a = (d / 48) * Math.PI * 2;
        const len = d % 4 === 0 ? 10 * scaleFactor : 5 * scaleFactor;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (outerR - len), Math.sin(a) * (outerR - len));
        ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
        ctx.strokeStyle = d % 4 === 0 ? primary : `${primary}55`;
        ctx.lineWidth = d % 4 === 0 ? 1.8 : 1;
        ctx.stroke();
      }

      // Sweeping conic radar wedge
      ctx.rotate(t * 1.4);
      const wedge = ctx.createRadialGradient(0, 0, 8, 0, 0, outerR);
      wedge.addColorStop(0, `${primary}44`);
      wedge.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, outerR, 0, 0.75);
      ctx.closePath();
      ctx.fillStyle = wedge;
      ctx.fill();
      ctx.restore();

      // 2. 3D Projected Geodesic Cage + Trefoil Knot
      const ax = t * 0.75;
      const ay = t * 1.15;
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);

      const project = (pt) => {
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.x * sinY + pt.z * cosY;
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = pt.y * sinX + z1 * cosX;
        const p = 240 / (240 - z2);
        return { sx: cx + x1 * p, sy: cy + y2 * p, z: z2 };
      };

      // Draw cage vertices
      const projCage = cagePts.map(project);
      for (let i = 0; i < projCage.length; i += 1) {
        const pt = projCage[i];
        const next = projCage[(i + 1) % projCage.length];
        if (i % segLon !== segLon - 1) {
          ctx.beginPath();
          ctx.moveTo(pt.sx, pt.sy);
          ctx.lineTo(next.sx, next.sy);
          ctx.strokeStyle = `rgba(167,139,250,${Math.max(0.12, (pt.z + 60) / 140).toFixed(2)})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      // Draw luminous 3D Trefoil Knot ribbon
      const projKnot = knotPts.map(project);
      for (let i = 0; i < projKnot.length; i += 1) {
        const a = projKnot[i];
        const b = projKnot[(i + 1) % projKnot.length];
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = i % 2 === 0 ? primary : secondary;
        ctx.lineWidth = a.z > 0 ? 2.6 : 1.3;
        ctx.shadowColor = primary;
        ctx.shadowBlur = a.z > 0 ? 12 : 4;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // 3. Three Inclined Orbital Rings with Comet Trails
      const orbits = [
        { rx: 94 * scaleFactor, ry: 30 * scaleFactor, tilt: -0.45, speed: 2.1, color: primary },
        { rx: 88 * scaleFactor, ry: 26 * scaleFactor, tilt: 0.55, speed: -1.7, color: secondary },
        { rx: 98 * scaleFactor, ry: 20 * scaleFactor, tilt: 0.05, speed: 1.25, color: tertiary },
      ];

      orbits.forEach((orb, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(orb.tilt);

        ctx.beginPath();
        ctx.ellipse(0, 0, orb.rx, orb.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `${orb.color}55`;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Comet tail
        const headTheta = t * orb.speed + idx * 2.1;
        for (let k = 0; k < 8; k += 1) {
          const th = headTheta - Math.sign(orb.speed) * k * 0.09;
          const sx = Math.cos(th) * orb.rx;
          const sy = Math.sin(th) * orb.ry;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(1, 3.8 - k * 0.4), 0, Math.PI * 2);
          ctx.fillStyle = k === 0 ? '#ffffff' : orb.color;
          ctx.globalAlpha = 1 - k * 0.11;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      });

      // Central Pulsing Nucleus
      const nucR = (9 + Math.sin(t * 4) * 2.4) * scaleFactor;
      const nuc = ctx.createRadialGradient(cx, cy, 1, cx, cy, nucR * 2.6);
      nuc.addColorStop(0, '#ffffff');
      nuc.addColorStop(0.3, primary);
      nuc.addColorStop(1, 'transparent');
      ctx.fillStyle = nuc;
      ctx.beginPath();
      ctx.arc(cx, cy, nucR * 2.6, 0, Math.PI * 2);
      ctx.fill();

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(animId);
  }, [budgetUsedPct, savingsProgressPct, healthy, size]);

  return (
    <div className="relative flex flex-col items-center justify-center shrink-0">
      <canvas
        ref={canvasRef}
        style={{ width: `${size}px`, height: `${size}px` }}
        aria-label="3D Quantum Hologram Reactor"
      />
      <div className="mt-1 flex items-center gap-3 font-mono-tech text-[10px] uppercase tracking-widest text-cyan-300">
        <span>TREFOIL_3D</span>
        <span className="text-emerald-300 animate-pulse">● 60FPS</span>
      </div>
    </div>
  );
}
