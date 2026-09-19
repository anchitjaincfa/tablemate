import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  return <main className="shell"><p className="eyebrow">TABLEMATE · DEMO</p><h1>Find your people over a great game.</h1><p className="lede">A local-only prototype for making board-game nights easier to join.</p><a className="button" href="/board">Explore the demo</a></main>;
}

createRoot(document.getElementById("root")!).render(<App />);
