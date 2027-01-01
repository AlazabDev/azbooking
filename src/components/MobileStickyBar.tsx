const MobileStickyBar = () => {
  const scrollToBooking = () => {
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-primary border-t border-primary-foreground/10 p-3">
      <button
        onClick={scrollToBooking}
        className="w-full bg-accent text-accent-foreground font-body font-bold text-sm py-3 hover:opacity-90 transition-opacity"
      >
        اطلب صيانة الآن
      </button>
    </div>
  );
};

export default MobileStickyBar;
