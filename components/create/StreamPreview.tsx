"use client";

import { formatDistanceStrict } from "date-fns";
import { formatBaseUnits, formatRateFromBaseUnits, formatTokenAmount } from "@/lib/format";
import { checkAmount } from "@/lib/validation";
import { AVERAGE_LEDGER_SECONDS } from "@/lib/streaming";
import type { TokenInfo } from "@/types";

export interface StreamPreviewProps {
  amount: string;
  token: TokenInfo;
  startDate: Date;
  endDate: Date;
  recipient: string;
  /** Optional cliff. When set it is the first claim milestone; otherwise the start is. */
  cliffDate?: Date | null;
}

/** Live-updating summary of what the configured stream will do, before submission. */
export function StreamPreview({ amount, token, startDate, endDate, recipient, cliffDate = null }: StreamPreviewProps) {
  const durationSeconds = (endDate.getTime() - startDate.getTime()) / 1000;
  const amountCheck = checkAmount(amount, token.decimals);
  const hasValidInputs = amountCheck.ok && durationSeconds > 0 && Boolean(token.symbol);

  if (!hasValidInputs || !amountCheck.ok) {
    // Name what is missing instead of showing a rate of zero.
    const missing: string[] = [];
    if (amount.trim() === "") missing.push("an amount");
    else if (!amountCheck.ok) missing.push(`a valid amount (${amountCheck.reason})`);
    if (!token.symbol) missing.push("a token");
    if (!(durationSeconds > 0)) missing.push("an end date after the start date");
    return (
      <div className="card border-dashed text-sm text-muted" role="status">
        <p>The rate preview appears once the stream is complete.</p>
        {missing.length > 0 && <p className="mt-1">Still needed: {missing.join(", ")}.</p>}
      </div>
    );
  }

  const totalAmount = amountCheck.baseUnits;
  const rate = formatRateFromBaseUnits(totalAmount, durationSeconds, token.symbol, token.decimals);
  const durationLabel = formatDistanceStrict(endDate, startDate);
  // Duration and rate per ledger come from the same dates, so they always change together.
  const durationLedgers = Math.max(1, Math.round(durationSeconds / AVERAGE_LEDGER_SECONDS));
  const perLedger = formatTokenAmount(totalAmount / BigInt(durationLedgers), token.symbol, token.decimals, token.decimals);

  return (
    <div className="card border-primary/20 bg-primary/5">
      <p className="text-sm text-muted">This stream will pay</p>
      <p className="mono-tabular mt-1 text-2xl font-bold text-primary">{rate.perDay} / day</p>
      <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
        <RateStat label="Per second" value={rate.perSecond} />
        <RateStat label="Per hour" value={rate.perHour} />
        <RateStat label="Per day" value={rate.perDay} />
      </div>
      <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
        <SummaryRow label="Recipient" value={recipient || "—"} mono />
        <SummaryRow
          label="Total amount"
          value={formatBaseUnits(totalAmount, token.decimals, { grouped: true }) + ` ${token.symbol}`}
        />
        <SummaryRow label="Duration" value={durationLabel} />
        <SummaryRow label="Duration (ledgers, estimated)" value={`≈ ${durationLedgers.toLocaleString()}`} />
        <SummaryRow label="Rate per ledger" value={perLedger} />
        <SummaryRow label="Starts" value={startDate.toLocaleString()} />
        {cliffDate && <SummaryRow label="Cliff (first claim)" value={cliffDate.toLocaleString()} />}
        {!cliffDate && <SummaryRow label="First claim" value={`${startDate.toLocaleString()} (the start)`} />}
        <SummaryRow label="Last accrual" value={endDate.toLocaleString()} />
      </div>
      <p className="mt-3 text-xs text-muted">
        Funds stop accruing at the end date. That is the last accrual, not the last withdrawal: the recipient can
        claim whatever has accrued at any time after the end.
      </p>
    </div>
  );
}

function RateStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-background px-3 py-2">
      <p className="text-muted">{label}</p>
      <p className="mono-tabular mt-0.5 font-medium text-white">{value}</p>
    </div>
  );
}

function SummaryRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted">{label}</span>
      <span className={mono ? "truncate pl-4 font-mono text-xs" : "font-medium"}>{value}</span>
    </div>
  );
}
