function splitSourceText(text = "") {
  if (!text) return { body: "", source: "" };
  const raw = String(text).trim();

  // Pisahkan baris "Sumber: ..." di akhir teks (baik setelah baris baru maupun di akhir paragraf)
  const match = raw.match(/(?:\r?\n+|\s+)(Sumber\s*:\s*[^\r\n]+)\s*$/i);
  if (!match) {
    return { body: raw, source: "" };
  }

  const body = raw.slice(0, match.index).trim();
  const source = match[1].trim();
  return { body, source };
}

export default function RichProse({
  text,
  className = "prose",
  clamp = false,
  hideSource = false,
}) {
  const { body, source } = splitSourceText(text);
  if (!body && !source) return null;

  return (
    <>
      {body && (
        <p className={`${className}${clamp ? " line-clamp-2" : ""}`}>{body}</p>
      )}
      {!hideSource && source && <p className="source-wm">{source}</p>}
    </>
  );
}
