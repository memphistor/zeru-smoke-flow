import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const rootEl = document.getElementById("root");

if (!rootEl) {
  throw new Error("Root element #root not found");
}

// Allow the browser to paint the initial HTML (e.g. the initial loader in index.html)
// before mounting React. This improves First Contentful Paint without changing UX.
const mount = () => createRoot(rootEl).render(<App />);

if (typeof window !== "undefined" && "requestAnimationFrame" in window) {
  window.requestAnimationFrame(mount);
} else {
  setTimeout(mount, 0);
}
