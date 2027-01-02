import { Link } from "react-router-dom";

const MobileStickyBar = () => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-primary border-t border-primary-foreground/10 p-3">
      <Link
        to="/booking"
        className="block w-full text-center bg-accent text-accent-foreground font-body font-bold text-sm py-3 hover:opacity-90 transition-opacity"
      >
        احجز موعد الآن
      </Link>
    </div>
  );
};

export default MobileStickyBar;
