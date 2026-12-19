import { useEffect, useState, useCallback } from "react";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Analyze from "./pages/Analyze.jsx";
import HowItWorks from "./pages/HowItWorks.jsx";
import About from "./pages/About.jsx";
import Learn from "./pages/Learn.jsx";
import History from "./pages/History.jsx";

const routes = { home: Home, analyze: Analyze, "how-it-works": HowItWorks, about: About, learn: Learn, history: History };
const current = () => { const h = window.location.hash.replace("#/", ""); return routes[h] ? h : "home"; };

export default function App() {
  const [page, setPage] = useState(current());
  const [theme, setTheme] = useState(localStorage.getItem("ts-theme") || "dark");
  const [toast, setToast] = useState(null);

  useEffect(() => { const f = () => { setPage(current()); window.scrollTo(0, 0); }; window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem("ts-theme", theme); }, [theme]);
  const notify = useCallback((msg, kind = "info") => { setToast({ msg, kind }); setTimeout(() => setToast(null), 3500); }, []);

  const Page = routes[page];
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Navbar page={page} theme={theme} toggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")} />
      <main id="main"><Page notify={notify} /></main>
      <Footer />
      {toast && <div className={`toast ${toast.kind}`} role="status" aria-live="polite">{toast.msg}</div>}
    </>
  );
}
