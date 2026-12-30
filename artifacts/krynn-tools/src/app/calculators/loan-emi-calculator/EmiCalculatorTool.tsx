import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { ToolPresetBar } from "@/components/tool/ToolPresetBar";
import { useWorkspace } from "@/lib/workspace-store";
import { DownloadSimple } from "@phosphor-icons/react";

interface Props {
  title: string;
  subtitle: string;
  howToUse: string[];
  faq: Array<{ question: string; answer: string }>;
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
}

type TenureUnit = "months" | "years";
type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

const CURRENCY_META: Record<CurrencyCode, { symbol: string; locale: string }> = {
  INR: { symbol: "₹", locale: "en-IN" },
  USD: { symbol: "$", locale: "en-US" },
  EUR: { symbol: "€", locale: "de-DE" },
  GBP: { symbol: "£", locale: "en-GB" },
};

const BUILT_IN_PRESETS: Array<{ label: string; values: Record<string, unknown> }> = [
  { label: "Home Loan 20y", values: { amount: 2500000, rate: 8.5, tenure: 20, tenureUnit: "years", extraPayment: 0, currency: "INR" } },
  { label: "US Mortgage 30y", values: { amount: 350000, rate: 6.5, tenure: 30, tenureUnit: "years", extraPayment: 0, currency: "USD" } },
  { label: "Car Loan 5y", values: { amount: 35000, rate: 7.2, tenure: 5, tenureUnit: "years", extraPayment: 0, currency: "USD" } },
  { label: "Personal Loan 3y", values: { amount: 500000, rate: 11.5, tenure: 3, tenureUnit: "years", extraPayment: 0, currency: "INR" } },
];

interface AmortizationRow {
  month: number;
  principal: number;
  interest: number;
  extra: number;
  balance: number;
}

export default function EmiCalculatorTool({
  title,
  subtitle,
  howToUse,
  faq,
  relatedTools,
  schema,
}: Props) {
  const { addHistoryEntry } = useWorkspace();
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [amount, setAmount] = useState("250000");
  const [rate, setRate] = useState("7.5");
  const [tenure, setTenure] = useState("20");
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>("years");
  const [extraPayment, setExtraPayment] = useState("0");
  const [showFullSchedule, setShowFullSchedule] = useState(false);

  const meta = CURRENCY_META[currency];
  const formatMoney = (n: number) =>
    `${meta.symbol}${Math.round(n).toLocaleString(meta.locale)}`;

  const calc = useMemo(() => {
    const principal = parseFloat(amount);
    const annualRate = parseFloat(rate);
    const tenureVal = parseFloat(tenure);
    const extra = Math.max(0, parseFloat(extraPayment) || 0);

    if (
      !Number.isFinite(principal) ||
      !Number.isFinite(annualRate) ||
      !Number.isFinite(tenureVal) ||
      principal <= 0 ||
      annualRate <= 0 ||
      tenureVal <= 0
    ) {
      return null;
    }

    const monthlyRate = annualRate / 12 / 100;
    const totalMonths = Math.max(1, Math.round(tenureUnit === "years" ? tenureVal * 12 : tenureVal));
    const emi =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
      (Math.pow(1 + monthlyRate, totalMonths) - 1);

    const baseTotalPayment = emi * totalMonths;
    const baseTotalInterest = baseTotalPayment - principal;

    const schedule: AmortizationRow[] = [];
    let balance = principal;
    let totalInterestPaid = 0;
    let month = 0;

    while (balance > 0.5 && month < totalMonths + 1) {
      month++;
      const interestPart = balance * monthlyRate;
      const basePrincipal = Math.max(0, emi - interestPart);
      const actualPrincipal = Math.min(balance, basePrincipal + extra);
      const appliedExtra = Math.max(0, actualPrincipal - basePrincipal);
      balance = Math.max(0, balance - actualPrincipal);
      totalInterestPaid += interestPart;
      schedule.push({
        month,
        principal: actualPrincipal - appliedExtra,
        interest: interestPart,
        extra: appliedExtra,
        balance,
      });
    }

    const totalPayment = principal + totalInterestPaid;
    const interestSaved = Math.max(0, baseTotalInterest - totalInterestPaid);
    const monthsSaved = Math.max(0, totalMonths - schedule.length);
    const principalPct = Math.round((principal / totalPayment) * 100);

    return {
      emi,
      totalPayment,
      totalInterestPaid,
      interestSaved,
      monthsSaved,
      principalPct,
      interestPct: 100 - principalPct,
      schedule,
      principal,
    };
  }, [amount, rate, tenure, tenureUnit, extraPayment]);

  const applyPreset = (values: Record<string, unknown>) => {
    if (typeof values.amount === "number") setAmount(String(values.amount));
    if (typeof values.rate === "number") setRate(String(values.rate));
    if (typeof values.tenure === "number") setTenure(String(values.tenure));
    if (values.tenureUnit === "years" || values.tenureUnit === "months") {
      setTenureUnit(values.tenureUnit);
    }
    if (typeof values.extraPayment === "number") setExtraPayment(String(values.extraPayment));
    if (values.currency === "INR" || values.currency === "USD" || values.currency === "EUR" || values.currency === "GBP") {
      setCurrency(values.currency);
    }
  };

  const exportCsv = () => {
    if (!calc) return;
    const header = "Month,Principal,Interest,Extra Payment,Remaining Balance\n";
    const rows = calc.schedule
      .map(
        (r) =>
          `${r.month},${r.principal.toFixed(2)},${r.interest.toFixed(2)},${r.extra.toFixed(2)},${r.balance.toFixed(2)}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `emi-schedule-${currency}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addHistoryEntry(
      "calculators",
      "loan-emi-calculator",
      `${formatMoney(calc.principal)} @ ${rate}% → ${formatMoney(calc.emi)}/mo`
    );
  };

  const visibleRows = calc
    ? showFullSchedule
      ? calc.schedule
      : calc.schedule.slice(0, 12)
    : [];

  return (
    <ToolLayout
      title={title}
      subtitle={subtitle}
      categorySlug="calculators"
      toolSlug="loan-emi-calculator"
      howToUse={howToUse}
      faq={faq}
      relatedTools={relatedTools}
      schema={schema}
    >
      <div className="space-y-6">
        <ToolPresetBar
          categorySlug="calculators"
          toolSlug="loan-emi-calculator"
          currentValues={{
            amount: Number(amount) || 0,
            rate: Number(rate) || 0,
            tenure: Number(tenure) || 0,
            tenureUnit,
            extraPayment: Number(extraPayment) || 0,
            currency,
          }}
          onApply={applyPreset}
          builtInPresets={BUILT_IN_PRESETS}
        />

        {/* Currency Switcher */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(["USD", "INR", "EUR", "GBP"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setCurrency(code)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                currency === code
                  ? "bg-[var(--color-primary)] text-white shadow-[0_0_12px_rgba(244,31,35,0.35)]"
                  : "border border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
              }`}
            >
              {CURRENCY_META[code].symbol} {code}
            </button>
          ))}
        </div>

        {/* Inputs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
              Loan Amount ({meta.symbol})
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="250000"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
              Interest Rate (% / yr)
            </label>
            <input
              type="number"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              step="0.1"
              placeholder="7.5"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
              Tenure
            </label>
            <div className="flex gap-1.5">
              <input
                type="number"
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                className="min-w-0 flex-1"
              />
              <select
                value={tenureUnit}
                onChange={(e) => setTenureUnit(e.target.value as TenureUnit)}
                className="!w-24 shrink-0"
              >
                <option value="years">Yrs</option>
                <option value="months">Mos</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
              Extra Monthly ({meta.symbol})
            </label>
            <input
              type="number"
              value={extraPayment}
              onChange={(e) => setExtraPayment(e.target.value)}
              min="0"
              placeholder="0"
            />
          </div>
        </div>

        {calc && (
          <div className="space-y-5">
            {/* Summary Metrics */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/8 p-4">
                <p className="text-xs text-[var(--color-muted-foreground)] mb-1">Monthly EMI</p>
                <p className="font-mono text-2xl font-extrabold text-[var(--color-primary)] tabular-nums">
                  {formatMoney(calc.emi)}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
                <p className="text-xs text-[var(--color-muted-foreground)] mb-1">Total Interest</p>
                <p className="font-mono text-2xl font-bold text-[var(--color-foreground)] tabular-nums">
                  {formatMoney(calc.totalInterestPaid)}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
                <p className="text-xs text-[var(--color-muted-foreground)] mb-1">Total Payment</p>
                <p className="font-mono text-2xl font-bold text-[var(--color-foreground)] tabular-nums">
                  {formatMoney(calc.totalPayment)}
                </p>
              </div>
            </div>

            {calc.interestSaved > 0 && (
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-300 font-medium">
                Adding {formatMoney(parseFloat(extraPayment) || 0)}/mo saves{" "}
                <strong>{formatMoney(calc.interestSaved)}</strong> in interest and finishes{" "}
                <strong>{calc.monthsSaved} {calc.monthsSaved === 1 ? "month" : "months"}</strong> early!
              </div>
            )}

            {/* Breakdown Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium text-[var(--color-muted-foreground)] tabular-nums">
                <span>Principal ({calc.principalPct}%)</span>
                <span>Interest ({calc.interestPct}%)</span>
              </div>
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-[var(--color-muted)]">
                <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${calc.principalPct}%` }} />
                <div className="h-full bg-[var(--color-primary)] transition-all duration-300" style={{ width: `${calc.interestPct}%` }} />
              </div>
            </div>

            {/* Amortization Table */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--color-foreground)]">
                  Amortization Schedule ({calc.schedule.length} months)
                </h3>
                <div className="flex items-center gap-2">
                  {calc.schedule.length > 12 && (
                    <button
                      type="button"
                      onClick={() => setShowFullSchedule((prev) => !prev)}
                      className="btn-secondary !min-h-[34px] !py-1 !px-3 !text-xs"
                    >
                      {showFullSchedule ? "Show first 12" : `Show all ${calc.schedule.length}`}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={exportCsv}
                    className="btn-secondary !min-h-[34px] !py-1 !px-3 !text-xs"
                  >
                    <DownloadSimple size={13} />
                    CSV
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto max-h-96 rounded-xl border border-[var(--color-border)] custom-scrollbar">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="sticky top-0 bg-[var(--color-muted)]">
                    <tr>
                      <th className="px-4 py-2.5 text-left font-semibold">Mo</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Principal</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Interest</th>
                      {parseFloat(extraPayment) > 0 && (
                        <th className="px-4 py-2.5 text-right font-semibold">Extra</th>
                      )}
                      <th className="px-4 py-2.5 text-right font-semibold">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {visibleRows.map((row) => (
                      <tr key={row.month} className="hover:bg-[var(--color-muted)]/30">
                        <td className="px-4 py-2 font-mono">{row.month}</td>
                        <td className="px-4 py-2 text-right font-mono text-emerald-500 tabular-nums">
                          {formatMoney(row.principal)}
                        </td>
                        <td className="px-4 py-2 text-right font-mono text-[var(--color-primary)] tabular-nums">
                          {formatMoney(row.interest)}
                        </td>
                        {parseFloat(extraPayment) > 0 && (
                          <td className="px-4 py-2 text-right font-mono text-sky-400 tabular-nums">
                            {formatMoney(row.extra)}
                          </td>
                        )}
                        <td className="px-4 py-2 text-right font-mono text-[var(--color-muted-foreground)] tabular-nums">
                          {formatMoney(row.balance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
