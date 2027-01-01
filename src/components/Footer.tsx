const Footer = () => {
  return (
    <footer className="bg-primary section-padding py-10 border-t border-primary-foreground/10">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-3">
          <img
            src="/alazab-icon.png"
            alt="شعار العزب"
            className="w-8 h-8 object-contain"
          />
          <span className="font-display text-primary-foreground text-lg font-bold">
            UberFix — شركة العزب
          </span>
        </div>

        <p className="font-body text-primary-foreground/60 text-sm">
          © {new Date().getFullYear()} شركة العزب للمقاولات المتكاملة. جميع الحقوق محفوظة.
        </p>

        <div className="flex flex-wrap justify-center gap-5 text-sm">
          <a
            href="https://alazab.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
          >
            الموقع الرسمي
          </a>
          <a
            href="https://www.facebook.com/alazab24"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
          >
            فيس بوك
          </a>
          <a
            href="https://www.instagram.com/alazab.co/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
          >
            انستجرام
          </a>
          <a
            href="https://www.youtube.com/@al-azab_co"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
          >
            يوتيوب
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
