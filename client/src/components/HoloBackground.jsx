import { useEffect, useRef } from 'react';

/**
 * High-Energy 24/7 Scientific Starship/JARVIS Canvas Backdrop:
 * - 3D Perspective Receding Quantum Horizon Grid
 * - Giant Rotating Dual HUD Azimuth Reticle Rings with Degree Ticks
 * - 3D Rotating Geodesic Sphere with Mouse Parallax
 * - High-Speed Cyber Data Streams & Shooting Plasma Pulses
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
    let mouseX = 0.5;
    let mouseY = 0.5;

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMouseMove = (e) => {
      mouseX = e.clientX / Math.max(1, w);
      mouseY = e.clientY / Math.max(1, h);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    // 3D Fibonacci Geodesic Sphere
    const spherePoints = [];
    const N = 110;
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

    const sphereEdges = [];
    for (let i = 0; i < N; i += 1) {
      for (let j = i + 1; j < N; j += 1) {
        const dx = spherePoints[i].x - spherePoints[j].x;
        const dy = spherePoints[i].y - spherePoints[j].y;
        const dz = spherePoints[i].z - spherePoints[j].z;
        if (dx * dx + dy * dy + dz * dz < 0.22) {
          sphereEdges.push([i, j]);
        }
      }
    }

    // Shooting high-speed cyber data streaks
    const streaks = Array.from({ length: 24 }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      speed: 2.2 + Math.random() * 3.8,
      len: 45 + Math.random() * 90,
      vertical: idx % 3 !== 0,
      color: idx % 3 === 0 ? '#a78bfa' : idx % 2 === 0 ? '#22d3ee' : '#34d399',
      alpha: 0.25 + Math.random() * 0.45,
    }));

    // Floating holographic particles
    const motes = Array.from({ length: 65 }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: 0.4 + Math.random() * 1.1,
      vy: -(0.35 + Math.random() * 0.7),
      vx: (Math.random() - 0.5) * 0.4,
      color: idx % 3 === 0 ? '167, 139, 250' : idx % 2 === 0 ? '34, 211, 238' : '52, 211, 153',
      phase: Math.random() * Math.PI * 2,
    }));

    let t = 0;
    let gridOffset = 0;

    const draw = () => {
      t += 0.024;
      gridOffset = (gridOffset + 0.9) % 40;
      ctx.clearRect(0, 0, w, h);

      // 1. 3D Perspective Receding Floor Grid at bottom 36%
      const horizonY = h * 0.66;
      const vanishX = w * (0.5 + (mouseX - 0.5) * 0.08);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, w, h - horizonY);
      ctx.clip();

      // Perspective radiating lines
      for (let i = -14; i <= 14; i += 1) {
        const bx = vanishX + i * (w * 0.11);
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(bx, h);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // Receding horizontal grid lines (accelerating toward viewer)
      for (let r = 0; r < 14; r += 1) {
        const frac = ((r + gridOffset / 40) / 14);
        const y = horizonY + Math.pow(frac, 2.2) * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.strokeStyle = `rgba(34, 211, 238, ${(frac * 0.22).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      // 2. Giant Rotating Dual HUD Azimuth Reticles (Right & Bottom-Left)
      const reticles = [
        { x: w * 0.84, y: h * 0.26, r: Math.min(w, h) * 0.27, speed: 0.28, color: '34, 211, 238' },
        { x: w * 0.16, y: h * 0.78, r: Math.min(w, h) * 0.2, speed: -0.36, color: '167, 139, 250' },
      ];
      reticles.forEach((ret) => {
        ctx.save();
        ctx.translate(ret.x, ret.y);
        ctx.rotate(t * ret.speed);

        // Outer dashed ring
        ctx.beginPath();
        ctx.arc(0, 0, ret.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ret.color}, 0.22)`;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([12, 8]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Degree tick marks
        for (let d = 0; d < 36; d += 1) {
          const a = (d / 36) * Math.PI * 2;
          const inner = d % 3 === 0 ? ret.r - 12 : ret.r - 6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
          ctx.lineTo(Math.cos(a) * ret.r, Math.sin(a) * ret.r);
          ctx.strokeStyle = `rgba(${ret.color}, ${d % 3 === 0 ? 0.45 : 0.2})`;
          ctx.lineWidth = d % 3 === 0 ? 1.5 : 1;
          ctx.stroke();
        }

        // Conic radar sweep inside reticle
        ctx.rotate(t * 0.85);
        const sweepGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, ret.r);
        sweepGrad.addColorStop(0, `rgba(${ret.color}, 0.14)`);
        sweepGrad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, ret.r, 0, 0.65);
        ctx.closePath();
        ctx.fillStyle = sweepGrad;
        ctx.fill();

        ctx.restore();
      });

      // 3. 3D Geodesic Sphere (Top-Right HUD Core)
      const cx = w * (0.84 + (mouseX - 0.5) * 0.03);
      const cy = h * (0.26 + (mouseY - 0.5) * 0.03);
      const R = Math.min(w, h) * 0.21;
      const ay = t * 0.45;
      const ax = 0.35 + Math.sin(t * 0.5) * 0.22;
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);

      const projected = spherePoints.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const perspective = 2.6 / (2.6 - z2 * 0.8);
        return {
          sx: cx + x1 * R * perspective,
          sy: cy + y2 * R * perspective,
          z: z2,
        };
      });

      ctx.lineWidth = 0.9;
      for (let e = 0; e < sphereEdges.length; e += 1) {
        const [i, j] = sphereEdges[e];
        const a = projected[i];
        const b = projected[j];
        const depthAlpha = Math.max(0.06, ((a.z + b.z) * 0.5 + 1) * 0.18);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = `rgba(34, 211, 238, ${depthAlpha.toFixed(3)})`;
        ctx.stroke();
      }

      for (let i = 0; i < projected.length; i += 1) {
        const pt = projected[i];
        const alpha = Math.max(0.15, (pt.z + 1) * 0.3);
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.z > 0 ? 2.1 : 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(165, 243, 252, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // 4. High-Speed Cyber Data Streaks
      streaks.forEach((s) => {
        if (s.vertical) {
          s.y -= s.speed;
          if (s.y + s.len < 0) {
            s.y = h + s.len;
            s.x = Math.random() * w;
          }
          const grad = ctx.createLinearGradient(s.x, s.y, s.x, s.y + s.len);
          grad.addColorStop(0, s.color);
          grad.addColorStop(1, 'transparent');
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x, s.y + s.len);
          ctx.strokeStyle = grad;
          ctx.globalAlpha = s.alpha;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.globalAlpha = 1;
        } else {
          s.x += s.speed;
          if (s.x - s.len > w) {
            s.x = -s.len;
            s.y = Math.random() * h;
          }
          const grad = ctx.createLinearGradient(s.x - s.len, s.y, s.x, s.y);
          grad.addColorStop(0, 'transparent');
          grad.addColorStop(1, s.color);
          ctx.beginPath();
          ctx.moveTo(s.x - s.len, s.y);
          ctx.lineTo(s.x, s.y);
          ctx.strokeStyle = grad;
          ctx.globalAlpha = s.alpha;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      });

      // 5. Floating Quantum Motes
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
        const pulse = 0.35 + 0.45 * Math.sin(t * 2 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.7 * m.z, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${m.color}, ${pulse.toFixed(3)})`;
        ctx.fill();
      }

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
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
            'radial-gradient(circle at 18% 15%, rgba(6, 182, 212, 0.2), transparent 45%), radial-gradient(circle at 82% 20%, rgba(139, 92, 246, 0.18), transparent 45%), radial-gradient(circle at 50% 90%, rgba(16, 185, 129, 0.15), transparent 48%)',
        }}
      />
      <div className="absolute inset-0 holo-grid-bg opacity-75" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 holo-scanlines opacity-55" />

      {/* Continuous Full-Viewport Laser Horizon Scanner */}
      <div
        className="absolute inset-x-0 h-28"
        style={{
          background:
            'linear-gradient(to bottom, transparent, rgba(34, 211, 238, 0.11), rgba(52, 211, 153, 0.06), transparent)',
          animation: 'holoScan 6.5s linear infinite',
        }}
      />
    </div>
  );
}
