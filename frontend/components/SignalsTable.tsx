import type { Signal, Source } from "@/lib/types";

const statusClass: Record<string, string> = {
  Operational: "pill ok",
  "Under construction": "pill warn",
};

export function SignalsTable({ signals, sources }: { signals: Signal[]; sources: Source[] }) {
  return (
    <div className="table-wrap">
      <table className="signals">
        <thead>
          <tr>
            <th scope="col">Signal</th>
            <th scope="col">Type</th>
            <th scope="col">Status</th>
            <th scope="col">Timeline</th>
            <th scope="col">What it is</th>
            <th scope="col">Source</th>
          </tr>
        </thead>
        <tbody>
          {signals.map((s) => {
            const src = sources.find((x) => x.id === s.source_id);
            return (
              <tr key={s.id} id={`signal-${s.id}`}>
                <th scope="row">{s.name}</th>
                <td>{s.type}</td>
                <td>
                  <span className={statusClass[s.status] ?? "pill"}>{s.status}</span>
                </td>
                <td>{s.timeline}</td>
                <td>{s.detail}</td>
                <td>
                  {src?.url ? (
                    <a href={src.url} target="_blank" rel="noopener noreferrer">
                      {src.name.split(":")[0]}
                    </a>
                  ) : (
                    (src?.name ?? s.source_id)
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
