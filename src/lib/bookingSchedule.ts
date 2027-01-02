export const SERVICE_OPTIONS = [
  "السباكة وكشف التسربات",
  "الأعمال الكهربائية",
  "التكييف والتهوية",
  "الدهانات والترميم",
  "النجارة والألوميتال والأقفال",
  "عقد صيانة فرع تجاري",
  "أخرى",
] as const;

// ساعات العمل الرسمية: من 09:00 حتى آخر موعد يبدأ 16:00 (قبل 17:00)
export const BOOKING_HOURS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
] as const;

export interface CairoNow {
  date: string; // YYYY-MM-DD
  hour: number; // 0..23
  minute: number; // 0..59
}

export interface ScheduleDay {
  date: string; // YYYY-MM-DD
  dayOfWeek: number; // 0=الأحد .. 6=السبت
  isWorkingDay: boolean;
  weekdayLabel: string;
  dayNumber: string;
  monthLabel: string;
}

export function getCairoNow(): CairoNow {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  const rawHour = Number(get("hour"));

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    hour: rawHour === 24 ? 0 : rawHour,
    minute: Number(get("minute")),
  };
}

export function getUpcomingDays(count = 14): ScheduleDay[] {
  const now = getCairoNow();
  const [y, m, d] = now.date.split("-").map(Number);

  const weekdayFmt = new Intl.DateTimeFormat("ar-EG", {
    weekday: "short",
    timeZone: "UTC",
  });
  const monthFmt = new Intl.DateTimeFormat("ar-EG", {
    month: "short",
    timeZone: "UTC",
  });

  const days: ScheduleDay[] = [];

  for (let i = 0; i < count; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    const date = dt.toISOString().slice(0, 10);
    const dayOfWeek = dt.getUTCDay();

    days.push({
      date,
      dayOfWeek,
      isWorkingDay: dayOfWeek >= 0 && dayOfWeek <= 4, // الأحد (0) إلى الخميس (4)
      weekdayLabel: weekdayFmt.format(dt),
      dayNumber: String(dt.getUTCDate()),
      monthLabel: monthFmt.format(dt),
    });
  }

  return days;
}

export function normalizeSlotTime(time: string): string {
  return time.slice(0, 5);
}

export function makeSlotKey(date: string, time: string): string {
  return `${date}__${normalizeSlotTime(time)}`;
}

export function isPastSlot(date: string, hourStr: string, now: CairoNow): boolean {
  if (date < now.date) return true;
  if (date > now.date) return false;
  const slotHour = Number(hourStr.slice(0, 2));
  return slotHour <= now.hour;
}

export function formatHourAr(hourStr: string): string {
  const hour = Number(hourStr.slice(0, 2));
  if (hour === 12) return "12:00 م";
  if (hour > 12) return `${hour - 12}:00 م`;
  return `${hour}:00 ص`;
}

export function formatFullDateAr(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}
