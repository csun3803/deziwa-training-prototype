import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";

/** 深链规范化：旧 hash、根路径、静态 404 回退后统一到 /login */
function normalizeEntryUrl() {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const { pathname, hash, search } = window.location;

  if (/^#\//.test(hash)) {
    try {
      const target = new URL(hash.slice(1), window.location.origin);
      window.history.replaceState(null, "", `${base}${target.pathname}${target.search}`);
      return;
    } catch {
      /* ignore */
    }
  }

  const atIndex =
    pathname === "/index.html" || (base && (pathname === `${base}/index.html` || pathname.endsWith("/index.html")));
  if (atIndex) {
    window.history.replaceState(null, "", `${base}/login${search}`);
    return;
  }

  if (pathname === base || pathname === `${base}/` || pathname === "/") {
    window.history.replaceState(null, "", `${base}/login${search}`);
  }
}

normalizeEntryUrl();

const router = getRouter();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
