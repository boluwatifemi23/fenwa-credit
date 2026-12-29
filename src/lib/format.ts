export const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");
export const nairaShort = (n: number) => (n >= 1_000_000 ? `₦${+(n / 1_000_000).toFixed(1)}m` : `₦${Math.round(n / 1000)}k`);

const tz = "Africa/Lagos";
export const lagosTime = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
export const lagosDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { timeZone: tz, day: "numeric", month: "short" });
export const lagosDateTime = (iso: string) => `${lagosDate(iso)}, ${lagosTime(iso)}`;

export function ago(iso: string, now = Date.now()) {
  const m = Math.round((now - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

/** Flat monthly rate, as most Nigerian SME lenders quote it. Illustration only. */
export function repayment(amount: number, months: number, monthlyRate: number, feeRate: number) {
  const interest = amount * monthlyRate * months;
  const fee = amount * feeRate;
  const total = amount + interest;
  return { interest, fee, total, monthly: total / months };
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;
