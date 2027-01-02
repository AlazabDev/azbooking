import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const navLinks = [
  { label: "الخدمات", href: "#services" },
  { label: "حجز موعد", route: "/booking" },
  { label: "تواصل معنا", href: "#contact" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLink = (link: (typeof navLinks)[number]) => {
    setOpen(false);
    if ("route" in link && link.route) {
      navigate(link.route);
      return;
    }
    if (!link.href) return;
    if (location.pathname !== "/") {
      navigate("/");
      window.setTimeout(() => {
        document.querySelector(link.href!)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
      return;
    }
    document.querySelector(link.href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-primary/95 backdrop-blur-sm border-b border-primary-foreground/10">
      <div className="section-padding max-w-[1400px] mx-auto flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/alazab-icon.png"
            alt="شعار العزب"
            className="w-9 h-9 object-contain"
          />
          <div className="leading-tight">
            <span className="block font-display text-primary-foreground text-lg font-bold">
              UberFix
            </span>
            <span className="block font-body text-primary-foreground/60 text-xs">
              شركة العزب للمقاولات
            </span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => handleLink(link)}
              className="font-body text-primary-foreground/80 text-sm hover:text-primary-foreground transition-colors duration-200"
            >
              {link.label}
            </button>
          ))}
          <Link
            to="/booking"
            className="bg-accent text-accent-foreground font-body font-bold text-sm px-5 py-2 hover:opacity-90 transition-opacity duration-200"
          >
            احجز معاينة
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-primary-foreground"
          aria-label="القائمة"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-primary border-t border-primary-foreground/10 section-padding py-5 space-y-4">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => handleLink(link)}
              className="block w-full text-right font-body text-primary-foreground/85 text-sm hover:text-primary-foreground"
            >
              {link.label}
            </button>
          ))}
          <Link
            to="/booking"
            onClick={() => setOpen(false)}
            className="block w-full bg-accent text-accent-foreground font-body font-bold text-sm px-5 py-3 text-center hover:opacity-90"
          >
            احجز معاينة
          </Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
