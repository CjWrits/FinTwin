import { useEffect, useRef } from 'react';

/**
 * High-Energy 24/7 Multi-Channel Fiber-Optic Ledger Packet Conduit Canvas.
 */
export default function LedgerPacketMatrixCanvas({ transactionCount = 0 }) {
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
      const h = 104;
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

    const packets = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * 700,
      lane: i % 4,
      speed: 2.0 + (i % 5) * 0.7,
      len: 26 + (i % 3) * 18,
      color: i % 4 === 0 ? '#34d399' : i % 4 === 1 ? '#22d3ee' : i % 4 === 2 ? '#a78bfa' : '#fb7185',
    }));

    let t = 0;
    const draw = () => {
      t += 0.05;
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);

      const lanes = [20, 42, 64, 86];
      lanes.forEach((ly, idx) => {
        ctx.beginPath();
        ctx.moveTo(0, ly);
        ctx.lineTo(w, ly);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.18)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Relay junction nodes
        for (let nx = 140; nx < w; nx += 180) {
          ctx.beginPath();
          ctx.arc(nx, ly, 3 + Math.sin(t + nx + idx) * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(34, 211, 238, 0.45)';
          ctx.fill();
        }
      });

      packets.forEach((p) => {
        p.x += p.speed;
        if (p.x - p.len > w) p.x = -p.len;

        const ly = lanes[p.lane];
        const grad = ctx.createLinearGradient(p.x - p.len, ly, p.x, ly);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(1, p.color);

        ctx.beginPath();
        ctx.moveTo(p.x - p.len, ly);
        ctx.lineTo(p.x, ly);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, ly, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.fillText('CH_01: INFLOW_BUS', 10, 14);
      ctx.fillText('CH_02: OUTFLOW_VECTOR', 10, 36);
      ctx.fillText('CH_03: BUDGET_SYNC', 10, 58);
      ctx.fillText(`CH_04: PAISE_INTEGRITY (${transactionCount} EV)`, 10, 80);

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [transactionCount]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[104px] rounded-xl bg-slate-950/85 border border-cyan-400/30"
      aria-label="Live ledger packet stream telemetry"
    />
  );
}
