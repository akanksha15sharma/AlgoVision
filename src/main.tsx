import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router";
import {legacyLocation} from "./app/metadata";
import App from "./app/App";
import "./index.css";
import "./visual-polish.css";
import "./audit.css";
const legacy=legacyLocation(window.location.pathname,window.location.hash);
if(legacy)window.history.replaceState(null,"",legacy);
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
