import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach the merger the custom shadows (app/globals.css), so shadow-elev-sm and shadow-xl are seen as
// the same property and the later one wins (instead of shadow-elev-sm being read as a shadow color).
const twMerge = extendTailwindMerge({
  extend: { theme: { shadow: ["elev-xs", "elev-sm", "elev-md", "elev-lg", "pill"] } },
});

// 1. Tailwind class merger (Prevents CSS conflicts in your components)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 2. Date formatter (bookings, reviews, audit log). Asia/Manila so server and client agree.
export function formatDate(dateString: string | Date) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Manila",
  });
}

export function formatDateTime(dateString: string | Date) {
  return new Date(dateString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Manila",
  });
}

// The booking form's date and time field (<input type="datetime-local">) sends a wall-clock time with no time zone,
// like "2027-01-05T10:00". The resident means Philippine time, but the server (UTC on Vercel) would read it as its
// own time and store 10:00 UTC, shown back as 6:00 PM. The Philippines is UTC+8 all year (no daylight saving).
const MANILA_OFFSET = "+08:00";
const LOCAL_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;

/** Reads a datetime-local value as Philippine time. Invalid input gives an Invalid Date. */
export function parseManilaDateTime(value: string): Date {
  return LOCAL_DATE_TIME.test(value) ? new Date(value + MANILA_OFFSET) : new Date(NaN);
}

/** The datetime-local value ("YYYY-MM-DDTHH:mm") of a moment in Philippine time, for the field's min. */
export function toManilaDateTimeLocal(date: Date): string {
  return new Date(date.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 16);
}

// 3. Currency formatter (service rates)
export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
}