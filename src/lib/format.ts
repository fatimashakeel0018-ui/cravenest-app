import type { OrderStatus } from "./types";

export function formatCurrency(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatOrderDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getStatusBadgeStyle(status: OrderStatus): string {
  switch (status) {
    case "Pending":
      return "bg-[#FBE8D3] text-[#8A4B14] border-[#F2CFA8]";
    case "Confirmed":
      return "bg-[#DCEBE9] text-[#123C3A] border-[#B8D6D2]";
    case "Preparing":
      return "bg-[#E2ECEB] text-[#123C3A] border-[#B8D6D2]";
    case "Out for Delivery":
      return "bg-[#FDE4CC] text-[#9C4A12] border-[#F4A261]";
    case "Delivered":
      return "bg-[#DDEFE2] text-[#1E5631] border-[#B5DCBF]";
    case "Cancelled":
      return "bg-[#F9E0DC] text-[#922B21] border-[#EAC0B9]";
    default:
      return "bg-neutral-soft text-ink border-neutral-border";
  }
}

export function getSafeImageUrl(url: string | null | undefined, fallback = "/images/hero-feast.png"): string {
  if (!url || !url.trim()) return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") || trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return fallback;
}
