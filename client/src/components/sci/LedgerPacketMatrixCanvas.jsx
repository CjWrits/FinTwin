import { useEffect, useRef } from 'react';

/**
 * 24/7 Ledger Telemetry Packet Conduit Canvas:
 * Simulates directional inflow/outflow data pulses flowing across calibrated channels.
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
      const h = 72;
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

    const packets = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * 600,
      lane: i % 3,
      speed: 1.4 + (i % 4) * 0.55,
      len: 18 + (i % 3) * 12,
      color: i % 3 === 0 ? '#34d399' : i % 3 === 1 ? '#22d3ee' : '#fb7185',
    }));

    const draw = () => {
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);

      const lanes = [18, 36, 54];
      lanes.forEach((ly) => {
        ctx.beginPath();
        ctx.moveTo(0, ly);
        ctx.lineTo(w, ly);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();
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
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, ly, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      ctx.fillStyle = '#94a3b8';
      ctx.font = '9px "JetBrains Mono", monospace';
      ctx.fillText(`CH_01: INFLOW_BUS`, 10, 12);
      ctx.fillText(`CH_02: EXPENSE_VECTOR`, 10, 31);
      ctx.fillText(`CH_03: PAISE_VERIFY (${transactionCount} EV)`, 10, 49);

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
      className="w-full h-[72px] rounded-xl bg-slate-950/80 border border-cyan-500/20"
      aria-label="Live ledger packet stream telemetry"
    />
  );
}
