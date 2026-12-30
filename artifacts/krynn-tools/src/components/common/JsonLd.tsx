import { useEffect } from "react";

interface JsonLdProps {
  id: string;
  data: Record<string, unknown> | object;
}

/**
 * Safely mounts and updates a single JSON-LD script in document.head,
 * removing it on unmount so SPA route changes never leave stale schemas.
 */
export default function JsonLd({ id, data }: JsonLdProps) {
  const serialized = JSON.stringify(data);

  useEffect(() => {
    const scriptId = `jsonld-${id}`;
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = serialized;

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [id, serialized]);

  return null;
}
