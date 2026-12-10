import { useState } from "react";
import { Magnetic } from "./ui";

const navLinks = [
  { name: "Home", href: "#hero" },
  { name: "Experience", href: "#experience" },
  { name: "Projects", href: "#projects" },
  { name: "Certifications", href: "#certifications" },
  { name: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <nav className={`nav ${isOpen ? "open" : ""}`}>
      <a href="#hero" className="logo">MY.PORTFOLIO</a>
      <button className="burger" aria-label="Menu" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <i /><i />
      </button>
      <div className="links">
        {navLinks.map((l) => (
          <Magnetic as="a" key={l.href} href={l.href} onClick={() => setIsOpen(false)}>{l.name}</Magnetic>
        ))}
      </div>
    </nav>
  );
}
