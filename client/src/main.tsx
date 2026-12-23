import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { startMeasurement } from "./lib/rental";

startMeasurement();

createRoot(document.getElementById("root")!).render(<App />);
