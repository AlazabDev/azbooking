import { useEffect, useMemo, useState, FormEvent, useCallback } from "react";
import { CalendarDays, CheckCircle2, Clock, Loader2, Lock } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  BOOKING_HOURS,
  SERVICE_OPTIONS,
  formatFullDateAr,
  formatHourAr,
  getCairoNow,
  getUpcomingDays,
  isPastSlot,
  makeSlotKey,
} from "@/lib/bookingSchedule";

const Booking = () => {
  const { toast } = useToast();

  const days = useMemo(() => getUpcomingDays(14), []);
  const firstDate = days[0].date;
  const lastDate = days[days.length - 1].date;

  const [cairoNow, setCairoNow] = useState(() => getCairoNow());
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [slotsError, setSlotsError] = useState<string | null>(null);

  const firstWorkingDay = useMemo(
    () => days.find((d) => d.isWorkingDay)?.date ?? firstDate,
    [days, firstDate]
  );

  const [selectedDate, setSelectedDate] = useState<string>(firstWorkingDay);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    date: string;
    time: string;
    serviceType: string;
  } | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState<"residential" | "commercial" | "other">("residential");
  const [serviceType, setServiceType] = useState<string>(SERVICE_OPTIONS[0]);
  const [urgency, setUrgency] = useState<"normal" | "urgent">("normal");
  const [problemDetails, setProblemDetails] = useState("");

  const fetchBookedSlots = useCallback(async () => {
    setLoadingSlots(true);
    setSlotsError(null);
    const { data, error } = await supabase
      .from("maintenance_appointment_slots")
      .select("appointment_date, appointment_time")
      .gte("appointment_date", firstDate)
      .lte("appointment_date", lastDate);

    if (error) {
      setSlotsError("تعذّر تحميل حالة المواعيد حاليًا. حاول تحديث الصفحة.");
      setLoadingSlots(false);
      return;
    }

    const next = new Set<string>();
    for (const row of data ?? []) {
      next.add(makeSlotKey(row.appointment_date, row.appointment_time));
    }
    setBookedSlots(next);
    setLoadingSlots(false);
  }, [firstDate, lastDate]);

  useEffect(() => {
    fetchBookedSlots();

    // تحديث الوقت كل دقيقة عشان المواعيد اللي فاتت تتعطّل تلقائيًا
    const timer = window.setInterval(() => {
      setCairoNow(getCairoNow());
    }, 60_000);

    // تحديث فوري عند حجز أي موعد جديد من زائر آخر
    const channel = supabase
      .channel("maintenance-slots-live")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "maintenance_appointment_slots",
        },
        (payload) => {
          const row = payload.new as {
            appointment_date?: string;
            appointment_time?: string;
          };
          if (!row.appointment_date || !row.appointment_time) return;
          const key = makeSlotKey(row.appointment_date, row.appointment_time);
          setBookedSlots((prev) => {
            const copy = new Set(prev);
            copy.add(key);
            return copy;
          });
          setSelectedTime((current) =>
            current && makeSlotKey(selectedDate, current) === key ? null : current
          );
        }
      )
      .subscribe();

    return () => {
      window.clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, [fetchBookedSlots, selectedDate]);

  const handleSelectDay = (date: string) => {
    setSelectedDate(date);
    setSelectedTime(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!selectedDate || !selectedTime) {
      toast({
        title: "اختر اليوم والموعد أولًا",
        description: "يرجى تحديد أحد المواعيد المتاحة قبل تأكيد الحجز.",
        variant: "destructive",
      });
      return;
    }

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

    const now = getCairoNow();
    if (isPastSlot(selectedDate, selectedTime, now)) {
      setCairoNow(now);
      setSelectedTime(null);
      toast({
        title: "هذا الموعد انتهى وقته",
        description: "اختر موعدًا قادمًا متاحًا.",
        variant: "destructive",
      });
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
        appointment_date: selectedDate,
        appointment_time: `${selectedTime}:00`,
      });

      if (error) {
        if (error.code === "23505") {
          setBookedSlots((prev) => {
            const copy = new Set(prev);
            copy.add(makeSlotKey(selectedDate, selectedTime));
            return copy;
          });
          setSelectedTime(null);
          toast({
            title: "تم حجز هذا الموعد للتو",
            description: "يرجى اختيار موعد آخر متاح.",
            variant: "destructive",
          });
          return;
        }
        throw error;
      }

      setBookedSlots((prev) => {
        const copy = new Set(prev);
        copy.add(makeSlotKey(selectedDate, selectedTime));
        return copy;
      });
      setConfirmedBooking({
        date: selectedDate,
        time: selectedTime,
        serviceType,
      });
      setSelectedTime(null);
      setFullName("");
      setPhone("");
      setEmail("");
      setLocation("");
      setProblemDetails("");
      setUrgency("normal");
      setPropertyType("residential");

      toast({
        title: "تم تأكيد حجز الموعد بنجاح",
        description: "سيتواصل معك فريق UberFix قبل الموعد.",
      });
    } catch {
      toast({
        title: "تعذر إتمام الحجز حاليًا",
        description: "يرجى المحاولة مرة أخرى أو الاتصال بنا على +201004006620.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedDayObj = days.find((d) => d.date === selectedDate);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-20 section-padding">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <p className="font-body text-accent text-sm font-bold mb-2">
              حجز موعد معاينة — UberFix
            </p>
            <h1 className="font-display text-foreground text-3xl sm:text-5xl font-extrabold">
              اختر اليوم والموعد المناسب
            </h1>
            <p className="font-body text-muted-foreground mt-3 max-w-2xl mx-auto">
              مواعيد العمل الرسمية من الأحد إلى الخميس، من 9:00 صباحًا حتى 5:00 مساءً بتوقيت القاهرة.
              المواعيد المحجوزة أو المنتهية تظهر مطفّية وغير قابلة للاختيار.
            </p>
          </div>

          {confirmedBooking ? (
            <div className="border border-accent/40 bg-accent/10 p-10 text-center max-w-2xl mx-auto">
              <CheckCircle2 size={48} className="text-accent mx-auto mb-4" />
              <h2 className="font-display text-foreground text-2xl sm:text-3xl font-bold">
                تم تأكيد موعدك بنجاح
              </h2>
              <p className="font-body text-muted-foreground mt-3">
                الخدمة: <span className="font-semibold text-foreground">{confirmedBooking.serviceType}</span>
              </p>
              <p className="font-body text-foreground font-semibold mt-1">
                {formatFullDateAr(confirmedBooking.date)} — الساعة {formatHourAr(confirmedBooking.time)}
              </p>
              <p className="font-body text-muted-foreground text-sm mt-4">
                سيتواصل معك فريق شركة العزب لتأكيد التفاصيل قبل الزيارة.
              </p>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="mt-8 bg-primary text-primary-foreground font-body font-bold text-sm px-8 py-3 hover:opacity-90 transition-opacity"
              >
                حجز موعد آخر
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* 1. اختيار اليوم */}
              <section className="border border-border bg-secondary/40 p-6 sm:p-8">
                <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                  <div className="flex items-center gap-2">
                    <CalendarDays size={20} className="text-accent" />
                    <h2 className="font-display text-foreground text-xl font-bold">
                      1. اختر اليوم
                    </h2>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 bg-background border border-border inline-block" />
                      متاح
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 bg-primary inline-block" />
                      محدد
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 bg-muted border border-border opacity-50 inline-block" />
                      مغلق / غير متاح
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                  {days.map((day) => {
                    const isSelected = day.date === selectedDate;
                    const isClosed = !day.isWorkingDay;

                    return (
                      <button
                        key={day.date}
                        type="button"
                        disabled={isClosed}
                        onClick={() => handleSelectDay(day.date)}
                        className={`p-3 border text-center transition-all ${
                          isClosed
                            ? "bg-muted text-muted-foreground border-border opacity-45 cursor-not-allowed"
                            : isSelected
                              ? "bg-primary text-primary-foreground border-primary shadow-sm"
                              : "bg-background text-foreground border-input hover:border-primary"
                        }`}
                      >
                        <span className="block text-xs font-medium opacity-80">
                          {day.weekdayLabel}
                        </span>
                        <span className="block font-display text-xl font-extrabold my-0.5">
                          {day.dayNumber}
                        </span>
                        <span className="block text-[11px] opacity-75">
                          {isClosed ? "مغلق" : day.monthLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. اختيار الساعة */}
              <section className="border border-border bg-secondary/40 p-6 sm:p-8">
                <div className="flex items-center justify-between flex-wrap gap-2 mb-5">
                  <div className="flex items-center gap-2">
                    <Clock size={20} className="text-accent" />
                    <h2 className="font-display text-foreground text-xl font-bold">
                      2. اختر الساعة
                    </h2>
                  </div>
                  {selectedDayObj && (
                    <span className="text-sm text-muted-foreground">
                      {formatFullDateAr(selectedDayObj.date)}
                    </span>
                  )}
                </div>

                {loadingSlots ? (
                  <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground text-sm">
                    <Loader2 size={18} className="animate-spin" />
                    <span>جارٍ تحميل المواعيد المتاحة...</span>
                  </div>
                ) : slotsError ? (
                  <div className="text-center py-8 space-y-3">
                    <p className="text-destructive text-sm">{slotsError}</p>
                    <button
                      type="button"
                      onClick={fetchBookedSlots}
                      className="border border-input bg-background px-5 py-2 text-sm font-semibold hover:border-primary"
                    >
                      إعادة المحاولة
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {BOOKING_HOURS.map((hour) => {
                      const slotKey = makeSlotKey(selectedDate, hour);
                      const isBooked = bookedSlots.has(slotKey);
                      const isPast = isPastSlot(selectedDate, hour, cairoNow);
                      const unavailable = isBooked || isPast || !selectedDayObj?.isWorkingDay;
                      const isSelected = selectedTime === hour && !unavailable;

                      return (
                        <button
                          key={hour}
                          type="button"
                          disabled={unavailable}
                          onClick={() => setSelectedTime(hour)}
                          aria-disabled={unavailable}
                          className={`py-4 px-3 border text-center transition-all ${
                            unavailable
                              ? "bg-muted text-muted-foreground border-border opacity-45 cursor-not-allowed line-through"
                              : isSelected
                                ? "bg-accent text-accent-foreground border-accent font-bold shadow-sm"
                                : "bg-background text-foreground border-input hover:border-accent"
                          }`}
                        >
                          <span className="block font-display text-base font-bold">
                            {formatHourAr(hour)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] mt-1 no-underline">
                            {unavailable ? (
                              <>
                                <Lock size={11} />
                                <span>{isBooked ? "غير متاح" : "انتهى"}</span>
                              </>
                            ) : isSelected ? (
                              <span>تم الاختيار</span>
                            ) : (
                              <span>متاح</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 3. بيانات العميل وتأكيد الحجز */}
              <form
                onSubmit={handleSubmit}
                className="border border-border bg-secondary/40 p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="font-display text-foreground text-xl font-bold">
                    3. بيانات الحجز
                  </h2>
                  {selectedTime && (
                    <span className="bg-accent/15 text-foreground border border-accent/40 px-3 py-1 text-xs font-bold">
                      الموعد المحدد: {formatFullDateAr(selectedDate)} — {formatHourAr(selectedTime)}
                    </span>
                  )}
                </div>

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
                      {SERVICE_OPTIONS.map((option) => (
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
                  disabled={submitting || !selectedTime}
                  className="w-full bg-accent text-accent-foreground font-body font-bold text-sm py-4 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>جارٍ تأكيد الحجز...</span>
                    </>
                  ) : selectedTime ? (
                    <span>تأكيد حجز الموعد ({formatHourAr(selectedTime)})</span>
                  ) : (
                    <span>اختر موعدًا متاحًا للمتابعة</span>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Booking;
