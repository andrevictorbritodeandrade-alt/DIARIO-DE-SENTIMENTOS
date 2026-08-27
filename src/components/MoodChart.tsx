import React, { useEffect, useRef, useState } from 'react';
import { RelatoEntry } from '../types';
import { TrendingUp, Sparkles, Heart } from 'lucide-react';

interface MoodChartProps {
  history: RelatoEntry[];
}

export const MoodChart: React.FC<MoodChartProps> = ({ history }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [timeRange, setTimeRange] = useState<7 | 14 | 30 | 90>(30);
  const [hoveredPoint, setHoveredPoint] = useState<{
    x: number;
    y: number;
    entry: RelatoEntry;
    canvasWidth: number;
  } | null>(null);

  // Filter entries based on time range
  const filteredHistory = React.useMemo(() => {
    const sorted = [...history].sort((a, b) => {
      const timeA = a.timestamp?.toMillis?.() || (a.data ? new Date(a.data).getTime() : 0);
      const timeB = b.timestamp?.toMillis?.() || (b.data ? new Date(b.data).getTime() : 0);
      return timeA - timeB;
    });

    return sorted.slice(-timeRange);
  }, [history, timeRange]);

  // Compute metrics
  const stats = React.useMemo(() => {
    if (filteredHistory.length === 0) return { avg: 0, min: 0, max: 0, count: 0 };
    const values = filteredHistory.map(h => h.escala || 5);
    const sum = values.reduce((acc, v) => acc + v, 0);
    const avg = Number((sum / values.length).toFixed(1));
    const min = Math.min(...values);
    const max = Math.max(...values);
    return { avg, min, max, count: values.length };
  }, [filteredHistory]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = container.clientWidth || 640;
    const height = 210;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    if (filteredHistory.length < 2) {
      ctx.fillStyle = '#78716c';
      ctx.font = '13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        filteredHistory.length === 1
          ? 'Mais 1 registro para traçar sua curva de bem-estar.'
          : 'Nenhum relato registrado neste período.',
        width / 2,
        height / 2
      );
      return;
    }

    const padding = { top: 25, right: 28, bottom: 35, left: 32 };
    const graphWidth = width - padding.left - padding.right;
    const graphHeight = height - padding.top - padding.bottom;
    const minScale = 1;
    const maxScale = 10;

    // Draw delicate horizontal grid lines
    ctx.strokeStyle = '#e7e5e4';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#a8a29e';
    ctx.font = '10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';

    [1, 3, 5, 7, 10].forEach((val) => {
      const y = padding.top + graphHeight - ((val - minScale) / (maxScale - minScale)) * graphHeight;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
      ctx.fillText(`${val}`, padding.left - 8, y + 3);
    });

    // Calculate (x, y) coordinates
    const points = filteredHistory.map((item, idx) => {
      const scaleVal = Math.min(10, Math.max(1, item.escala || 5));
      const x = padding.left + (idx / (filteredHistory.length - 1)) * graphWidth;
      const y = padding.top + graphHeight - ((scaleVal - minScale) / (maxScale - minScale)) * graphHeight;
      return { x, y, item };
    });

    // Soft gradient area fill (Calm sage/emerald tone)
    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, 'rgba(13, 148, 136, 0.28)');
    gradient.addColorStop(0.6, 'rgba(13, 148, 136, 0.08)');
    gradient.addColorStop(1, 'rgba(13, 148, 136, 0.0)');

    ctx.beginPath();
    ctx.moveTo(points[0].x, height - padding.bottom);
    points.forEach((pt, i) => {
      if (i === 0) {
        ctx.lineTo(pt.x, pt.y);
      } else {
        const prev = points[i - 1];
        const cpX = (prev.x + pt.x) / 2;
        ctx.bezierCurveTo(cpX, prev.y, cpX, pt.y, pt.x, pt.y);
      }
    });
    ctx.lineTo(points[points.length - 1].x, height - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Main line curve
    ctx.beginPath();
    ctx.strokeStyle = '#0d9488';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    points.forEach((pt, i) => {
      if (i === 0) {
        ctx.moveTo(pt.x, pt.y);
      } else {
        const prev = points[i - 1];
        const cpX = (prev.x + pt.x) / 2;
        ctx.bezierCurveTo(cpX, prev.y, cpX, pt.y, pt.x, pt.y);
      }
    });
    ctx.stroke();

    // Draw node points & dates
    const labelStep = Math.max(1, Math.floor(points.length / 6));
    ctx.textAlign = 'center';
    ctx.fillStyle = '#78716c';
    ctx.font = '10px "Plus Jakarta Sans", sans-serif';

    points.forEach((pt, idx) => {
      // Circle points
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#0d9488';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Dates on X-axis
      if (idx % labelStep === 0 || idx === points.length - 1) {
        const rawDate = pt.item.timestamp?.toDate?.() || (pt.item.data ? new Date(pt.item.data) : null);
        if (rawDate) {
          const formatted = `${rawDate.getDate().toString().padStart(2, '0')}/${(rawDate.getMonth() + 1).toString().padStart(2, '0')}`;
          ctx.fillText(formatted, pt.x, height - 10);
        }
      }
    });
  }, [filteredHistory]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || filteredHistory.length < 2) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    const width = rect.width;
    const height = 210;
    const padding = { top: 25, right: 28, bottom: 35, left: 32 };
    const graphWidth = width - padding.left - padding.right;
    const graphHeight = height - padding.top - padding.bottom;
    const minScale = 1;
    const maxScale = 10;

    let closest = null;
    let minDist = 25;

    filteredHistory.forEach((item, idx) => {
      const scaleVal = Math.min(10, Math.max(1, item.escala || 5));
      const x = padding.left + (idx / (filteredHistory.length - 1)) * graphWidth;
      const y = padding.top + graphHeight - ((scaleVal - minScale) / (maxScale - minScale)) * graphHeight;
      const dist = Math.hypot(clientX - x, clientY - y);
      if (dist < minDist) {
        minDist = dist;
        closest = { x, y, entry: item, canvasWidth: width };
      }
    });

    setHoveredPoint(closest);
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
  };

  return (
    <div id="mood-chart-card" className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/80 shadow-sm shadow-stone-200/50 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-stone-100 pb-3.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-800">
              Evolução do Bem-Estar
            </h2>
            <p className="text-xs text-stone-500">
              Acompanhe seu fluxo de energia e humor ao longo do tempo
            </p>
          </div>
        </div>

        {/* Time range selector pills */}
        <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl self-start sm:self-center">
          {([7, 14, 30, 90] as const).map((days) => (
            <button
              key={days}
              id={`time-range-btn-${days}`}
              type="button"
              onClick={() => setTimeRange(days)}
              className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-all ${
                timeRange === days
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              {days} dias
            </button>
          ))}
        </div>
      </div>

      {/* Stats summary row */}
      {stats.count > 0 && (
        <div className="grid grid-cols-4 gap-2 text-center bg-stone-50/80 p-3 rounded-2xl border border-stone-200/60">
          <div>
            <div className="text-[11px] text-stone-500 font-medium">Registros</div>
            <div className="text-sm sm:text-base font-bold text-stone-800">{stats.count}</div>
          </div>
          <div>
            <div className="text-[11px] text-stone-500 font-medium">Média</div>
            <div className="text-sm sm:text-base font-bold text-teal-600">{stats.avg}/10</div>
          </div>
          <div>
            <div className="text-[11px] text-stone-500 font-medium">Mais Baixo</div>
            <div className="text-sm sm:text-base font-bold text-rose-500">{stats.min}/10</div>
          </div>
          <div>
            <div className="text-[11px] text-stone-500 font-medium">Pico Mais Alto</div>
            <div className="text-sm sm:text-base font-bold text-emerald-600">{stats.max}/10</div>
          </div>
        </div>
      )}

      {/* Canvas */}
      <div ref={containerRef} className="relative w-full bg-gradient-to-b from-stone-50/40 to-white rounded-2xl border border-stone-200/60 p-2 overflow-hidden">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full cursor-crosshair block"
        />

        {hoveredPoint && (
          <div
            className="absolute pointer-events-none z-10 bg-stone-900 text-white text-xs p-3 rounded-2xl shadow-xl max-w-xs transition-all transform -translate-x-1/2 -translate-y-full mb-3"
            style={{
              left: `${Math.max(80, Math.min(hoveredPoint.canvasWidth - 80, hoveredPoint.x))}px`,
              top: `${hoveredPoint.y}px`
            }}
          >
            <div className="flex items-center justify-between gap-2 font-bold text-teal-300 mb-1">
              <span>Nível: {hoveredPoint.entry.escala}/10</span>
              <span className="text-[10px] text-stone-400 font-normal">
                {hoveredPoint.entry.timestamp?.toDate?.()
                  ? hoveredPoint.entry.timestamp.toDate().toLocaleDateString('pt-BR')
                  : ''}
              </span>
            </div>
            <p className="text-stone-200 line-clamp-2 text-[11px] leading-relaxed">
              {hoveredPoint.entry.texto || '(Sem relato textual)'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
