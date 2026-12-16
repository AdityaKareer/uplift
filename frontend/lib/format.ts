const inrFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export const inr = (n: number) => `₹${inrFormatter.format(n)}`;
export const num = (n: number) => inrFormatter.format(n);

export const pct = (n: number, digits = 1) => `${n > 0 ? "+" : ""}${n.toFixed(digits)}%`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-03" -> "Mar 2026" */
export const monthLabel = (period: string) => {
  const [y, m] = period.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};

/** "2026-03" -> "Mar ’26", short enough for chart axes on phones */
export const shortMonthLabel = (period: string) => {
  const [y, m] = period.split("-").map(Number);
  return `${MONTHS[m - 1]} ’${String(y).slice(2)}`;
};

/** "2026-12-08" -> "8 December 2026", without timezone surprises */
export const longDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  const full = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${d} ${full[m - 1]} ${y}`;
};
