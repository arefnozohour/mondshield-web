// PREVIEW-ONLY math shown while a trader is filling out a form, mirroring the backend's
// authoritative calculation (MondShield.Domain.Money.CompensationCalculator / the withdrawal
// broker-share rule) purely for on-screen feedback before submit. The real numbers always come
// back from the server response after the POST — never trust these for anything beyond display.
// Compensation preview intentionally does NOT apply the lifetime cap: there is no trader-facing
// endpoint for their own remaining cap, so `computedCoverage` here may be higher than the
// `cappedAmount` the server actually pays — the post-submit screen shows the real capped figure.

export function previewCompensationCoverage(
  totalTradingLoss: number,
  commissionPaid: number,
  coveragePercent: number
): number {
  const coverableLoss = Math.max(0, totalTradingLoss - commissionPaid);
  return coverableLoss * (coveragePercent / 100);
}

export interface WithdrawalPreview {
  gross: number;
  brokerShare: number;
  net: number;
  capped: boolean;
}

export function previewWithdrawal(
  requestedAmount: number,
  availableProfit: number,
  brokerSharePercent: number
): WithdrawalPreview {
  const gross = Math.max(0, Math.min(requestedAmount, availableProfit));
  const brokerShare = gross * (brokerSharePercent / 100);
  const net = gross - brokerShare;
  const capped = requestedAmount > availableProfit + 0.001;
  return { gross, brokerShare, net, capped };
}
