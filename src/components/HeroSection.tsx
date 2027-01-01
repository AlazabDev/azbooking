import { ArrowLeft, PhoneCall, ShieldCheck } from "lucide-react";

const highlights = [
  { value: "+4,800", label: "وحدة سكنية مخدومة" },
  { value: "+340", label: "فرع تجاري" },
  { value: "2009", label: "بداية العمل في القاهرة الكبرى" },
  { value: "+7 سنوات", label: "خبرة كل فني على الأقل" },
];

const HeroSection = () => {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-[90vh] pt-24 pb-16 flex flex-col justify-between bg-primary text-primary-foreground overflow-hidden">
      <div className="section-padding max-w-[1400px] mx-auto w-full my-auto py-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 border border-accent/40 bg-accent/10 px-4 py-1.5 text-accent text-xs font-semibold mb-6">
            <ShieldCheck size={16} />
            <span>خط إنتاج متخصص من شركة العزب</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.15]">
            UberFix — بنصلّح صح من أول مرة
          </h1>

          <p className="font-body text-primary-foreground/75 text-base sm:text-lg leading-relaxed mt-6 max-w-2xl">
            خدمات صيانة معمارية متكاملة للوحدات السكنية والفروع التجارية: سباكة،
            كهرباء، تكييف، ترميم وتشطيبات، بإشراف هندسي وفنيين معتمدين.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-10">
            <button
              onClick={() => scrollTo("booking")}
              className="inline-flex items-center gap-2 bg-accent text-accent-foreground font-body font-bold text-sm px-8 py-4 hover:opacity-90 transition-opacity"
            >
              <span>اطلب صيانة الآن</span>
              <ArrowLeft size={18} />
            </button>

            <a
              href="tel:+201004006620"
              dir="ltr"
              className="inline-flex items-center gap-2 border border-primary-foreground/25 text-primary-foreground font-body font-semibold text-sm px-6 py-4 hover:bg-primary-foreground/10 transition-colors"
            >
              <PhoneCall size={16} />
              <span>+20 100 400 6620</span>
            </a>
          </div>
        </div>
      </div>

      <div className="section-padding max-w-[1400px] mx-auto w-full pt-8 border-t border-primary-foreground/10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {highlights.map((item) => (
            <div key={item.label}>
              <p className="font-display text-accent text-2xl sm:text-3xl font-extrabold">
                {item.value}
              </p>
              <p className="font-body text-primary-foreground/70 text-xs sm:text-sm mt-1">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

