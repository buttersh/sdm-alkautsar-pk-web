import { ExternalLink } from "lucide-react";

function splitSourceText(text = "") {
  if (!text) return { body: "", sourceLabel: "", sourceUrl: "" };
  const raw = String(text).trim();

  const match = raw.match(/(?:\r?\n+|\s+)(Sumber\s*:\s*[^\r\n]+)\s*$/i);
  if (!match) {
    return { body: raw, sourceLabel: "", sourceUrl: "" };
  }

  const body = raw.slice(0, match.index).trim();
  const rawSource = match[1].trim();
  const urlMatch = rawSource.match(/\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s]+)/i);
  const sourceUrl = urlMatch ? (urlMatch[1] || urlMatch[2]) : "";
  const sourceLabel = urlMatch
    ? rawSource.replace(urlMatch[0], "").replace(/\s{2,}/g, " ").trim().replace(/[.\s]+$/, "")
    : rawSource;

  return { body, sourceLabel, sourceUrl };
}

function renderBoldPrefix(line) {
  const m = line.match(/^([^:]{2,42}):\s+(.+)$/);
  if (!m) return line;
  return (
    <>
      <strong>{m[1]}:</strong> {m[2]}
    </>
  );
}

function parseBlocks(body) {
  const paragraphs = body.split(/\r?\n\s*\r?\n/);
  const blocks = [];

  for (const para of paragraphs) {
    const lines = para
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const next = lines[i + 1];

      // Subjudul yang berakhir ":" dan diikuti daftar/teks
      if (
        line.endsWith(":") &&
        line.length <= 90 &&
        next &&
        (/^[-•]\s+/.test(next) || /^\d+\.\s+/.test(next) || lines.length > 1)
      ) {
        blocks.push({ type: "heading", text: line.slice(0, -1) });
        i += 1;
        continue;
      }

      // Daftar bullet (- item)
      if (/^[-•]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^[-•]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^[-•]\s+/, ""));
          i += 1;
        }
        blocks.push({ type: "ul", items });
        continue;
      }

      // Daftar bernomor (1. item)
      if (/^\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\d+\.\s+/, ""));
          i += 1;
        }
        blocks.push({ type: "ol", items });
        continue;
      }

      // Paragraf biasa
      const buf = [line];
      i += 1;
      while (
        i < lines.length &&
        !/^[-•]\s+/.test(lines[i]) &&
        !/^\d+\.\s+/.test(lines[i]) &&
        !(lines[i].endsWith(":") && lines[i].length <= 90)
      ) {
        buf.push(lines[i]);
        i += 1;
      }
      blocks.push({ type: "p", text: buf.join(" ") });
    }
  }

  return blocks;
}

export default function RichProse({
  text,
  className = "prose",
  clamp = false,
  structured = false,
  hideSource = false,
  showSourceButton = false,
}) {
  const { body, sourceLabel, sourceUrl } = splitSourceText(text);
  if (!body && !sourceLabel && !sourceUrl) return null;

  const blocks = structured && body ? parseBlocks(body) : null;

  return (
    <>
      {structured && blocks ? (
        <div className="rich-prose">
          {blocks.map((blk, idx) => {
            if (blk.type === "heading") {
              return (
                <h3 key={idx} className="prose-heading">
                  {blk.text}
                </h3>
              );
            }
            if (blk.type === "ul") {
              return (
                <ul key={idx} className="prose-ul">
                  {blk.items.map((item, j) => (
                    <li key={j}>{renderBoldPrefix(item)}</li>
                  ))}
                </ul>
              );
            }
            if (blk.type === "ol") {
              return (
                <ol key={idx} className="prose-ol">
                  {blk.items.map((item, j) => (
                    <li key={j}>{renderBoldPrefix(item)}</li>
                  ))}
                </ol>
              );
            }
            return (
              <p key={idx} className="prose-p">
                {blk.text}
              </p>
            );
          })}
        </div>
      ) : (
        body && (
          <p className={`${className}${clamp ? " line-clamp-2" : ""}`}>
            {body}
          </p>
        )
      )}

      {!hideSource && (sourceLabel || sourceUrl) && (
        <div className="source-wm-bar">
          <p className="source-wm">
            {sourceLabel || "Sumber resmi"}
            {sourceUrl && !showSourceButton && (
              <>
                {" · "}
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-wm-link"
                >
                  Buka tautan asli <ExternalLink size={11} />
                </a>
              </>
            )}
          </p>
          {sourceUrl && showSourceButton && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm source-cta-btn"
            >
              Lihat Sumber Asli <ExternalLink size={13} />
            </a>
          )}
        </div>
      )}
    </>
  );
}
