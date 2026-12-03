import type { CSSProperties } from "react";

export function StatFunnel({ stages }: { stages: { name: string; n: number }[] }) {
  const max = Math.max(1, stages[0]?.n || 0);
  return (
    <ol className="stat-funnel">
      {stages.map((s, i) => {
        const prev = stages[i - 1];
        const conv = prev && prev.n ? Math.round((s.n / prev.n) * 100) : null;
        const taper = Math.max(42, Math.round((s.n / max) * 100));
        return (
          <li key={s.name} className="stat-funnel-row" style={{ "--funnel-w": `${taper}%` } as CSSProperties}>
            <span className="stat-funnel-lab">{s.name}</span>
            <div className="stat-funnel-track" aria-hidden="true">
              <i />
            </div>
            <span className="num stat-funnel-val">{s.n}</span>
            <span className="stat-funnel-conv muted num">{conv == null ? "—" : conv + "%"}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function StatHist({ bands }: { bands: { lab: string; n: number }[] }) {
  const max = Math.max(1, ...bands.map((b) => b.n));
  const peak = Math.max(...bands.map((b) => b.n));
  return (
    <div className="stat-hist" role="img" aria-label="成绩分布">
      <div className="stat-hist-grid" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} />
        ))}
      </div>
      {bands.map((b) => (
        <div key={b.lab} className={`stat-hist-col${b.n === peak && peak > 0 ? " is-peak" : ""}`}>
          <span className="num">{b.n || ""}</span>
          <span className="stat-hist-bar">
            <i style={{ height: (b.n / max) * 100 + "%" }} />
          </span>
          <em>{b.lab}</em>
        </div>
      ))}
    </div>
  );
}

export function StatGrouped({
  rows,
}: {
  rows: { name: string; course: number; exam: number; hasCourse: boolean; hasExam: boolean }[];
}) {
  if (!rows.length) return <p className="muted">没有符合条件的岗位。</p>;
  return (
    <div className="stat-group">
      <div className="stat-group-head muted">
        <span className="stat-group-head-name">岗位</span>
        <div className="stat-group-head-scale">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
        <span className="stat-group-head-pct">课/考</span>
      </div>
      <div className="stat-group-body">
        {rows.map((r) => (
          <div key={r.name} className="stat-group-row">
            <span className="stat-group-name">{r.name}</span>
            <div className="stat-group-bars">
              <div className="stat-group-bar" title={`课程 ${r.hasCourse ? r.course + "%" : "无"}`}>
                <i className="is-course" style={{ width: r.hasCourse ? r.course + "%" : "0" }} />
              </div>
              <div className="stat-group-bar" title={`考试 ${r.hasExam ? r.exam + "%" : "无"}`}>
                <i className="is-exam" style={{ width: r.hasExam ? r.exam + "%" : "0" }} />
              </div>
            </div>
            <span className="num stat-group-pct">
              {r.hasCourse ? r.course + "%" : "—"}
              <span className="stat-group-sep">/</span>
              {r.hasExam ? r.exam + "%" : "—"}
            </span>
          </div>
        ))}
      </div>
      <div className="stat-group-legend muted">
        <span>
          <i className="is-course" aria-hidden="true" /> 课程完成
        </span>
        <span>
          <i className="is-exam" aria-hidden="true" /> 考试达标
        </span>
      </div>
    </div>
  );
}

function trendX(i: number, n: number, span: number, inset: number) {
  if (n <= 1) return inset + span / 2;
  return inset + (i / (n - 1)) * span;
}

export function StatTrend({ points }: { points: { lab: string; n: number }[] }) {
  const w = 600;
  const h = 120;
  const padY = 14;
  const inset = 12;
  const span = w - inset * 2;
  const plotH = h - padY * 2;
  const baseY = h - padY;
  const max = Math.max(1, ...points.map((p) => p.n));
  const minLift = 4;
  const coords = points.map((p, i) => {
    const x = trendX(i, points.length, span, inset);
    const lift = plotH * (p.n / max);
    const y = p.n === 0 ? baseY - minLift : baseY - lift;
    return { ...p, x, y };
  });
  const line = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const area = `${coords[0].x},${baseY} ${line} ${coords[coords.length - 1].x},${baseY}`;
  const grids = [0.25, 0.5, 0.75].map((t) => padY + plotH * (1 - t));
  return (
    <div className="stat-trend">
      <div className="stat-trend-plot">
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" className="stat-trend-svg" aria-hidden="true">
          <defs>
            <linearGradient id="stat-trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {grids.map((gy) => (
            <line key={gy} x1={inset} x2={w - inset} y1={gy} y2={gy} className="stat-chart-grid" />
          ))}
          <polygon points={area} className="stat-trend-area" fill="url(#stat-trend-fill)" />
          <polyline points={line} className="stat-trend-line" />
          {coords.map((c) => (
            <g key={c.lab}>
              {c.n > 0 ? <circle cx={c.x} cy={c.y} r="7" className="stat-trend-halo" /> : null}
              <circle cx={c.x} cy={c.y} r={c.n > 0 ? 4 : 3} className={`stat-trend-dot${c.n === 0 ? " is-zero" : ""}`} />
            </g>
          ))}
        </svg>
      </div>
      <div className="stat-trend-axis">
        {points.map((p) => (
          <span key={p.lab}>
            {p.lab.slice(5)} 月
            <b className="num">{p.n}</b>
          </span>
        ))}
      </div>
    </div>
  );
}