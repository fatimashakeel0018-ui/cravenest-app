import { CheckCircle2, XCircle } from "lucide-react";
import { ORDER_PROGRESS_STEPS, type OrderStatus } from "@/lib/types";

interface OrderStatusStepperProps {
  status: OrderStatus;
}

export function OrderStatusStepper({ status }: OrderStatusStepperProps) {
  if (status === "Cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-[#EAC0B9] bg-[#F9E0DC] p-4 text-sm text-[#922B21]">
        <XCircle className="h-6 w-6 shrink-0" />
        <div>
          <p className="font-display font-bold">Order Cancelled</p>
          <p className="text-xs opacity-90">
            This order was cancelled and will not be delivered.
          </p>
        </div>
      </div>
    );
  }

  const currentIdx = ORDER_PROGRESS_STEPS.indexOf(status);

  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2">
      <ol className="flex items-center justify-between min-w-[460px] gap-2">
        {ORDER_PROGRESS_STEPS.map((step, index) => {
          const completed = index <= currentIdx;
          const active = index === currentIdx;
          return (
            <li key={step} className="relative flex flex-1 flex-col items-center text-center">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-4 -left-1/2 h-1 w-full -z-0 ${
                    index <= currentIdx ? "bg-orange-warm" : "bg-neutral-border"
                  }`}
                />
              )}
              <span
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-all ${
                  active
                    ? "border-teal-deep bg-orange-warm text-teal-deep scale-110 shadow-sm"
                    : completed
                      ? "border-teal-deep bg-teal-deep text-cream"
                      : "border-neutral-border bg-white text-ink-muted"
                }`}
              >
                {completed ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
              </span>
              <span
                className={`mt-2 text-[11px] sm:text-xs font-semibold ${
                  completed ? "text-teal-deep" : "text-ink-muted"
                }`}
              >
                {step}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
