import { useState } from "react";
const links = [["analyze", "Analyze"], ["how-it-works", "How it works"], ["learn", "Learn"], ["history", "History"], ["about", "About"]];
export default function Navbar({ page, theme, toggleTheme }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav glass">
      <a href="#/home" className="logo" aria-label="TRUTHSCAN home"><span className="logo-mark" aria-hidden="true" />TRUTHSCAN</a>
      <button className="menu-btn" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="nav-links" className={open ? "open" : ""}>
        {links.map(([id, label]) => (
          <a key={id} href={`#/${id}`} aria-current={page === id ? "page" : undefined} onClick={() => setOpen(false)}>{label}</a>
        ))}
        <button className="ghost" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>{theme === "dark" ? "Light" : "Dark"}</button>
      </nav>
    </header>
  );
}
