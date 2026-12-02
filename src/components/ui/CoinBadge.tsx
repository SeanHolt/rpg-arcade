"use client";

type Props = {
  amount: number | string;
  className?: string;
};

export function CoinBadge({ amount, className = "" }: Props) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap ${className}`}>
      <svg
        viewBox="0 0 16 16"
        className="h-3.5 w-3.5 shrink-0"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="7" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.2" />
        <rect x="7" y="4.5" width="2" height="7" rx="0.8" fill="#fef08a" />
      </svg>
      <span>{amount}</span>
    </span>
  );
}
