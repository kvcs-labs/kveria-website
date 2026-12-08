import { createRoot } from "react-dom/client";
import { WebsiteApp } from "./App.tsx";

if (typeof document !== "undefined") {
  const rootEl = document.getElementById("root");
  if (rootEl !== null) {
    createRoot(rootEl).render(<WebsiteApp />);
  }
}
