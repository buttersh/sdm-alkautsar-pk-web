import { useEffect } from "react";

const DEFAULT_SUFFIX = "SDIT Muhammadiyah Al-Kautsar Gumpang Kartasura";

export function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} — ${DEFAULT_SUFFIX}` : DEFAULT_SUFFIX;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "description";
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", description);
    }
  }, [title, description]);
}
