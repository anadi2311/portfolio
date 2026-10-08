"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    SwaggerUIBundle?: (opts: {
      url: string;
      dom_id: string;
      deepLinking?: boolean;
      tryItOutEnabled?: boolean;
      docExpansion?: string;
    }) => void;
  }
}

/**
 * Swagger UI via CDN (avoids React 19 peer conflicts with swagger-ui-react).
 * Spec: /openapi.json
 */
export function SwaggerApiDocs() {
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;

    const cssId = "swagger-ui-css";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css";
      document.head.appendChild(link);
    }

    const script = document.createElement("script");
    script.src = "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js";
    script.async = true;
    script.onload = () => {
      window.SwaggerUIBundle?.({
        url: "/openapi.json",
        dom_id: "#swagger-ui",
        deepLinking: true,
        tryItOutEnabled: true,
        docExpansion: "list",
      });
    };
    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  return <div id="swagger-ui" className="swagger-ui-wrap min-h-[24rem]" />;
}
