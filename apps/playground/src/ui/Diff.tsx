import { computeLineDiff } from "../lib/formatters";

export function Diff({ before, after }: { before: string; after: string }) {
  const lines = computeLineDiff(before, after);

  return (
    <pre className="diff-view" aria-label="Rewritten diff">
      {lines.map((line, idx) => {
        const prefix = line.kind === "added" ? "+ " : line.kind === "removed" ? "- " : "  ";
        return (
          <div key={`${idx}-${line.kind}`} className={`diff-line diff-${line.kind}`}>
            <span className="diff-prefix">{prefix}</span>
            <span>{line.text}</span>
          </div>
        );
      })}
    </pre>
  );
}
