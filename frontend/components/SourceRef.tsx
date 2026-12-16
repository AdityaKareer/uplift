import type { Source } from "@/lib/types";

/** Small "Source: …" line that jumps to the full citation at the bottom of the page. */
export function SourceRef({ id, sources, period }: { id: string; sources: Source[]; period?: string }) {
  const s = sources.find((x) => x.id === id);
  const label = s ? s.name.split(":")[0] : id;
  return (
    <a className="source-ref" href={`#source-${id}`}>
      Source: {label}
      {period ? `, ${period}` : ""}
    </a>
  );
}
