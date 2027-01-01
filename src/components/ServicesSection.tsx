import {
  Wrench,
  Zap,
  Snowflake,
  PaintBucket,
  Hammer,
  Building2,
  ArrowLeft,
} from "lucide-react";

const services = [
  {
    icon: Wrench,
    name: "السباكة وكشف التسربات",
    description:
      "إصلاح الأعطال والتسربات، صيانة شبكات المياه والصرف، وتركيب الأدوات الصحية.",
  },
  {
    icon: Zap,
    name: "الأعمال الكهربائية",
    description:
      "فحص اللوحات، معالجة القفلات، صيانة الإنارة وتمديد النقاط الكهربائية بأمان.",
  },
  {
    icon: Snowflake,
    name: "التكييف والتهوية",
    description:
      "صيانة دورية، شحن فريون، تنظيف الوحدات ومعالجة مشاكل التبريد والتسريب.",
  },
  {
    icon: PaintBucket,
    name: "الدهانات والترميم",
    description:
      "معالجة الرطوبة والشروخ، إعادة الدهان، وتجديد الحوائط والأسقف المعمارية.",
  },
  {
    icon: Hammer,
    name: "النجارة والألوميتال والأقفال",
    description:
      "ضبط وإصلاح الأبواب والشبابيك، تغيير المفصلات والكوالين وصيانة المطابخ.",
  },
  {
    icon: Building2,
    name: "عقود صيانة الفروع التجارية",
    description:
      "خطط صيانة وقائية وطارئة للشركات والمحلات والمعارض لضمان استمرار العمل.",
  },
];

const ServicesSection = () => {
  const scrollToBooking = () => {
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="services" className="py-24 section-padding bg-secondary">
      <div className="max-w-[1400px] mx-auto">
        <div className="max-w-2xl">
          <p className="font-body text-accent text-sm font-bold mb-2">
            خدمات UberFix
          </p>
          <h2 className="font-display text-secondary-foreground text-3xl sm:text-5xl font-extrabold">
            حلول الصيانة المعمارية
          </h2>
          <p className="font-body text-muted-foreground mt-4 leading-relaxed">
            فريق متخصص لتغطية أعطال المنازل والشركات بسرعة ودقة مع معاينة واضحة قبل التنفيذ.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.name}
                className="bg-background border border-border p-8 flex flex-col justify-between hover:border-accent transition-colors"
              >
                <div>
                  <div className="w-11 h-11 bg-accent/15 text-accent flex items-center justify-center mb-5">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-display text-foreground text-xl font-bold">
                    {service.name}
                  </h3>
                  <p className="font-body text-muted-foreground text-sm leading-relaxed mt-3">
                    {service.description}
                  </p>
                </div>

                <button
                  onClick={scrollToBooking}
                  className="inline-flex items-center gap-2 text-accent font-body font-bold text-sm mt-6 hover:opacity-80"
                >
                  <span>اطلب هذه الخدمة</span>
                  <ArrowLeft size={15} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;

