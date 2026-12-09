import { useEffect, useRef } from 'react';

/**
 * 24/7 Global Scientific Background:
 * Renders a 3D perspective rotating geodesic wireframe sphere in the background
 * paired with drifting coordinate crosshairs and depth-layered telemetry particles.
 */
export default function HoloBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    // Precompute 3D Fibonacci sphere points for a scientific geodesic lattice
    const spherePoints = [];
    const N = 90;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i += 1) {
      const y = 1 - (i / (N - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      spherePoints.push({
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
      });
    }

    // Precompute neighbor links on sphere
    const sphereEdges = [];
    for (let i = 0; i < N; i += 1) {
      for (let j = i + 1; j < N; j += 1) {
        const dx = spherePoints[i].x - spherePoints[j].x;
        const dy = spherePoints[i].y - spherePoints[j].y;
        const dz = spherePoints[i].z - spherePoints[j].z;
        if (dx * dx + dy * dy + dz * dz < 0.24) {
          sphereEdges.push([i, j]);
        }
      }
    }

    // Depth-layered drifting telemetry motes
    const motes = Array.from({ length: 42 }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: 0.3 + Math.random() * 0.9,
      vy: -(0.18 + Math.random() * 0.35),
      vx: (Math.random() - 0.5) * 0.25,
      color: idx % 2 === 0 ? '34, 211, 238' : '52, 211, 153',
      phase: Math.random() * Math.PI * 2,
    }));

    let angleY = 0;
    let angleX = 0.28;
    let time = 0;

    const draw = () => {
      time += 0.02;
      angleY += 0.0032;
      angleX = 0.28 + Math.sin(time * 0.4) * 0.14;

      ctx.clearRect(0, 0, w, h);

      // 1. Background 3D Geodesic Sphere (top-right orbital anchor)
      const cx = w * 0.84;
      const cy = h * 0.24;
      const R = Math.min(w, h) * 0.28;
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const projected = spherePoints.map((p) => {
        // Rotate around Y
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        // Rotate around X
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const perspective = 2.6 / (2.6 - z2 * 0.8);
        return {
          sx: cx + x1 * R * perspective,
          sy: cy + y2 * R * perspective,
          z: z2,
        };
      });

      ctx.lineWidth = 0.75;
      for (let e = 0; e < sphereEdges.length; e += 1) {
        const [i, j] = sphereEdges[e];
        const a = projected[i];
        const b = projected[j];
        const depthAlpha = Math.max(0.03, ((a.z + b.z) * 0.5 + 1) * 0.09);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = `rgba(34, 211, 238, ${depthAlpha.toFixed(3)})`;
        ctx.stroke();
      }

      for (let i = 0; i < projected.length; i += 1) {
        const pt = projected[i];
        const alpha = Math.max(0.08, (pt.z + 1) * 0.18);
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.z > 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(103, 232, 249, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // 2. Depth-layered drifting motes
      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        m.x += m.vx * m.z;
        m.y += m.vy * m.z;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;

        const pulse = 0.25 + 0.25 * Math.sin(time * 1.4 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.4 * m.z, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${m.color}, ${pulse.toFixed(3)})`;
        ctx.fill();
      }

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 16% 18%, rgba(6, 182, 212, 0.14), transparent 44%), radial-gradient(circle at 84% 20%, rgba(139, 92, 246, 0.13), transparent 44%), radial-gradient(circle at 50% 92%, rgba(16, 185, 129, 0.11), transparent 46%)',
        }}
      />
      <div className="absolute inset-0 holo-grid-bg opacity-70" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 holo-scanlines opacity-45" />
    </div>
  );
}
