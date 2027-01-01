import { MapPin, Phone, Clock, MessageCircle } from "lucide-react";

const ContactSection = () => {
  return (
    <section id="contact" className="py-24 section-padding bg-secondary">
      <div className="max-w-[1400px] mx-auto grid md:grid-cols-2 gap-12">
        <div>
          <p className="font-body text-accent text-sm font-bold mb-2">
            تواصل معنا
          </p>
          <h2 className="font-display text-secondary-foreground text-3xl sm:text-5xl font-extrabold">
            فروعنا ومواعيد العمل
          </h2>

          <div className="mt-10 space-y-8">
            <div className="flex items-start gap-4">
              <MapPin size={20} className="text-accent mt-1 shrink-0" />
              <div>
                <p className="font-body text-secondary-foreground font-bold">
                  المقر الرئيسي — القاهرة
                </p>
                <p className="font-body text-muted-foreground text-sm mt-1">
                  مصر، القاهرة، المعادي، ش 500 متفرع من ش الجزائر
                </p>
                <a
                  href="tel:+201004006620"
                  dir="ltr"
                  className="inline-block font-body text-accent font-semibold text-sm mt-1"
                >
                  +201004006620
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <MapPin size={20} className="text-accent mt-1 shrink-0" />
              <div>
                <p className="font-body text-secondary-foreground font-bold">
                  فرع الدقهلية — نبروه
                </p>
                <p className="font-body text-muted-foreground text-sm mt-1">
                  مصر، الدقهلية، مدينة نبروه، ش المحطة
                </p>
                <a
                  href="tel:+201014536600"
                  dir="ltr"
                  className="inline-block font-body text-accent font-semibold text-sm mt-1"
                >
                  +201014536600
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Clock size={20} className="text-accent mt-1 shrink-0" />
              <div>
                <p className="font-body text-secondary-foreground font-bold">
                  ساعات العمل
                </p>
                <p className="font-body text-muted-foreground text-sm mt-1">
                  الأحد – الخميس: 9:00 ص – 5:00 م
                </p>
                <p className="font-body text-muted-foreground text-sm">
                  الجمعة – السبت: مغلق
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-primary text-primary-foreground p-8 sm:p-12 flex flex-col justify-center">
          <Phone size={28} className="text-accent mb-5" />
          <h3 className="font-display text-2xl sm:text-3xl font-extrabold">
            تحتاج مساعدة سريعة؟
          </h3>
          <p className="font-body text-primary-foreground/75 mt-3 leading-relaxed">
            تواصل معنا مباشرة عبر الهاتف أو واتساب لحجز معاينة أو متابعة طلب صيانة حالي.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <a
              href="https://wa.me/c/201004006620"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-accent text-accent-foreground font-body font-bold text-sm px-6 py-4 hover:opacity-90"
            >
              <MessageCircle size={18} />
              <span>واتساب العزب</span>
            </a>
            <a
              href="tel:+201004006620"
              dir="ltr"
              className="inline-flex items-center justify-center gap-2 border border-primary-foreground/30 text-primary-foreground font-body font-semibold text-sm px-6 py-4 hover:bg-primary-foreground/10"
            >
              <span>+20 100 400 6620</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
