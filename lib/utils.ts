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

// 3. Currency formatter (service rates)
export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
}