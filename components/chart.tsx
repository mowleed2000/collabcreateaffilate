import type { DayPoint } from "@/lib/series";

export function SeriesChart({ series }: { series: DayPoint[] }) {
  const max = Math.max(1, ...series.flatMap((point) => [point.clicks, point.applications]));
  const width = 640;
  const height = 180;
  const pad = 8;
  const slot = (width - pad * 2) / series.length;

  return (
    <figure>
      <figcaption className="sr-only">Clicks and applications over the last {series.length} days.</figcaption>
      <div className="chart-legend">
        <span><i className="swatch swatch-ink" aria-hidden="true" /> Clicks</span>
        <span><i className="swatch swatch-ox" aria-hidden="true" /> Applications</span>
      </div>
      <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Bar chart of clicks and applications">
        {series.map((point, index) => {
          const x = pad + index * slot;
          const clickHeight = (point.clicks / max) * (height - 18);
          const appHeight = (point.applications / max) * (height - 18);
          const bar = Math.max(4, slot * 0.28);
          return (
            <g key={point.key}>
              <rect x={x} y={height - 16 - clickHeight} width={bar} height={clickHeight} fill="#141c18" />
              <rect x={x + bar + 2} y={height - 16 - appHeight} width={bar} height={appHeight} fill="#8e3b2f" />
            </g>
          );
        })}
      </svg>
      <details>
        <summary>View daily figures</summary>
        <div className="table-wrap">
          <table>
            <caption className="sr-only">Daily clicks and applications</caption>
            <thead>
              <tr>
                <th>Day</th>
                <th>Clicks</th>
                <th>Applications</th>
              </tr>
            </thead>
            <tbody>
              {series.map((point) => (
                <tr key={point.key}>
                  <td>{point.label}</td>
                  <td>{point.clicks}</td>
                  <td>{point.applications}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
