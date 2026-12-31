import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
// @ts-ignore - Font package stylesheet side-effect imports are handled by the bundler
import "@fontsource/inter/400.css";
// @ts-ignore - Font package stylesheet side-effect imports are handled by the bundler
import "@fontsource/inter/500.css";
// @ts-ignore - Font package stylesheet side-effect imports are handled by the bundler
import "@fontsource/inter/600.css";
// @ts-ignore - Font package stylesheet side-effect imports are handled by the bundler
import "@fontsource/inter/700.css";
// @ts-ignore - Font package stylesheet side-effect imports are handled by the bundler
import "@fontsource/plus-jakarta-sans/400.css";
// @ts-ignore - Font package stylesheet side-effect imports are handled by the bundler
import "@fontsource/plus-jakarta-sans/500.css";
// @ts-ignore - Font package stylesheet side-effect imports are handled by the bundler
import "@fontsource/plus-jakarta-sans/600.css";
// @ts-ignore - Font package stylesheet side-effect imports are handled by the bundler
import "@fontsource/plus-jakarta-sans/700.css";
import App from "./App";
import Providers from "./providers";
// @ts-ignore - Global stylesheet side-effect imports are handled by the bundler
import "../styles/index.css";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Providers>
      <App />
    </Providers>
  </React.StrictMode>,);