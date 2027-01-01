import { useState, FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const serviceOptions = [
  "السباكة وكشف التسربات",
  "الأعمال الكهربائية",
  "التكييف والتهوية",
  "الدهانات والترميم",
  "النجارة والألوميتال والأقفال",
  "عقد صيانة فرع تجاري",
  "أخرى",
];

const BookingSection = () => {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState<"residential" | "commercial" | "other">("residential");
  const [serviceType, setServiceType] = useState(serviceOptions[0]);
  const [urgency, setUrgency] = useState<"normal" | "urgent">("normal");
  const [problemDetails, setProblemDetails] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanLocation = location.trim();
    const cleanDetails = problemDetails.trim();

    if (cleanName.length < 2 || cleanName.length > 120) {
      toast({ title: "يرجى إدخال الاسم الكامل بشكل صحيح", variant: "destructive" });
      return;
    }
    if (cleanPhone.length < 7 || cleanPhone.length > 25) {
      toast({ title: "يرجى إدخال رقم هاتف صحيح", variant: "destructive" });
      return;
    }
    if (cleanLocation.length < 2 || cleanLocation.length > 160) {
      toast({ title: "يرجى إدخال العنوان أو المنطقة", variant: "destructive" });
      return;
    }
    if (cleanEmail && cleanEmail.length > 255) {
      toast({ title: "البريد الإلكتروني طويل جدًا", variant: "destructive" });
      return;
    }
    if (cleanDetails.length > 1200) {
      toast({ title: "وصف المشكلة يجب ألا يتجاوز 1200 حرف", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("maintenance_requests").insert({
        id: crypto.randomUUID(),
        full_name: cleanName,
        phone: cleanPhone,
        email: cleanEmail || null,
        location: cleanLocation,
        property_type: propertyType,
        service_type: serviceType,
        urgency,
        problem_details: cleanDetails || null,
      });

      if (error) {
        throw error;
      }

      setSubmitted(true);
      setFullName("");
      setPhone("");
      setEmail("");
      setLocation("");
      setProblemDetails("");
      setUrgency("normal");
      setPropertyType("residential");
      toast({
        title: "تم تسجيل طلب الصيانة بنجاح",
        description: "سيتواصل معك فريق UberFix لتأكيد الموعد.",
      });
    } catch {
      toast({
        title: "تعذر إرسال الطلب حاليًا",
        description: "يرجى المحاولة مرة أخرى أو الاتصال بنا على +201004006620.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="py-24 section-padding bg-background">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <p className="font-body text-accent text-sm font-bold mb-2">
            نموذج الحجز
          </p>
          <h2 className="font-display text-foreground text-3xl sm:text-5xl font-extrabold">
            سجّل طلب صيانة
          </h2>
          <p className="font-body text-muted-foreground mt-3">
            املأ البيانات التالية وسيقوم فريق العزب بالتواصل معك لتأكيد موعد المعاينة.
          </p>
        </div>

        {submitted ? (
          <div className="border border-accent/40 bg-accent/10 p-10 text-center">
            <CheckCircle2 size={44} className="text-accent mx-auto mb-4" />
            <h3 className="font-display text-foreground text-2xl font-bold">
              تم استلام طلبك بنجاح
            </h3>
            <p className="font-body text-muted-foreground mt-2">
              شكرًا لتواصلك مع UberFix. سيتواصل معك فريقنا في أقرب وقت لتحديد الموعد.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-6 bg-primary text-primary-foreground font-body font-bold text-sm px-6 py-3 hover:opacity-90"
            >
              إرسال طلب آخر
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="border border-border bg-secondary/40 p-6 sm:p-10 space-y-6"
          >
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-body text-sm font-semibold mb-2">
                  الاسم الكامل *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="محمد أحمد"
                  className="w-full border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="block font-body text-sm font-semibold mb-2">
                  رقم الهاتف *
                </label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01000000000"
                  className="w-full border border-input bg-background px-4 py-3 text-sm text-right focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-body text-sm font-semibold mb-2">
                  البريد الإلكتروني (اختياري)
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full border border-input bg-background px-4 py-3 text-sm text-right focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="block font-body text-sm font-semibold mb-2">
                  المدينة / المنطقة *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="القاهرة - المعادي"
                  className="w-full border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-body text-sm font-semibold mb-2">
                  نوع العقار *
                </label>
                <select
                  value={propertyType}
                  onChange={(e) =>
                    setPropertyType(e.target.value as "residential" | "commercial" | "other")
                  }
                  className="w-full border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="residential">سكني (شقة / فيلا)</option>
                  <option value="commercial">تجاري (فرع / مكتب / محل)</option>
                  <option value="other">أخرى</option>
                </select>
              </div>

              <div>
                <label className="block font-body text-sm font-semibold mb-2">
                  نوع الخدمة *
                </label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {serviceOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-body text-sm font-semibold mb-2">
                درجة الاستعجال
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setUrgency("normal")}
                  className={`py-3 text-sm font-semibold border transition-colors ${
                    urgency === "normal"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-foreground border-input"
                  }`}
                >
                  عادي
                </button>
                <button
                  type="button"
                  onClick={() => setUrgency("urgent")}
                  className={`py-3 text-sm font-semibold border transition-colors ${
                    urgency === "urgent"
                      ? "bg-accent text-accent-foreground border-accent"
                      : "bg-background text-foreground border-input"
                  }`}
                >
                  عاجل
                </button>
              </div>
            </div>

            <div>
              <label className="block font-body text-sm font-semibold mb-2">
                تفاصيل المشكلة (اختياري)
              </label>
              <textarea
                rows={4}
                value={problemDetails}
                onChange={(e) => setProblemDetails(e.target.value)}
                placeholder="اشرح باختصار العطل أو العمل المطلوب..."
                className="w-full border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-accent text-accent-foreground font-body font-bold text-sm py-4 hover:opacity-90 transition-opacity disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>جارٍ إرسال الطلب...</span>
                </>
              ) : (
                <span>إرسال طلب الصيانة</span>
              )}
            </button>
          </form>
        )}
      </div>
    </section>
  );
};

export default BookingSection;
