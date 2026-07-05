import Icon from "@/components/Icon";

const STEPS = [
  { label: "Account", icon: "check" },
  { label: "Business", icon: "package" },
  { label: "Verification", icon: "shield-check" },
  { label: "Payouts", icon: "wallet" },
];

/** Horizontal Account → Business → Verification → Payouts progress. */
export default function VendorStepper({ current }: { current: number }) {
  return (
    <div className="flex items-start justify-between">
      {STEPS.map((s, i) => {
        const done = i < current;
        const active = i === current;
        const on = done || active;
        return (
          <div key={s.label} className="flex flex-1 items-start">
            <div className="flex flex-col items-center gap-2 text-center">
              <span className={`flex h-11 w-11 items-center justify-center rounded-full ${
                on ? "bg-brand text-white" : "border-2 border-ink/15 text-ink/40"
              }`}>
                <Icon name={done ? "check" : s.icon} size={18} />
              </span>
              <span className={`text-sm font-bold ${on ? "text-ink" : "text-ink/40"}`}>{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                aria-hidden
                className={`mx-1 mt-5 h-0.5 flex-1 rounded-full ${done ? "bg-brand" : "bg-ink/15"}`}
                style={{ borderTop: done ? "none" : "2px dashed transparent" }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
