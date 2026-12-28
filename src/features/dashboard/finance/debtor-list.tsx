"use client";
import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import { debtors, formatNumber } from "../demo/demo-data";
export function DebtorList() {
  const [reminder, setReminder] = useState("");
  return (
    <>
      <div>
        {debtors.map((debtor) => (
          <div
            className="grid grid-cols-[minmax(0,_1fr)_auto] items-center gap-2 [border-bottom:1px_solid_#f0f3f7] py-[15px]"
            key={debtor.unit}
          >
            <div className="flex items-center gap-2 [&_.ui-workspace-avatar]:w-[32px] [&_.ui-workspace-avatar]:h-[32px] [&_.ui-workspace-avatar]:text-[10px] [&_strong]:text-[11px] [&_strong]:[font-weight:550] [&_strong]:block [&_small]:text-[9px] [&_small]:text-[color:var(--secondary)] [&_small]:block">
              <span className="ui-workspace-avatar w-[39px] h-[39px] rounded-[50%] [background:#eaf0f7] text-brand grid place-items-center text-[11px] [font-weight:650] shrink-0">
                {debtor.name.slice(0, 1)}
              </span>
              <div>
                <strong>{debtor.name}</strong>
                <small>واحد {formatNumber(debtor.unit)}</small>
              </div>
            </div>
            <strong className="text-[12px] [font-weight:650] text-[color:var(--negative)] [text-align:end]">
              {formatNumber(debtor.amount)}
            </strong>
            <div className="flex items-center justify-between gap-2 ps-10 [grid-column:1/-1] [&_small]:text-[color:#a99779] [&_small]:text-[9px]">
              <small>{formatNumber(debtor.months)} ماه معوق</small>
              <button
                className="inline-flex items-center justify-center gap-[5px] [background:transparent] text-[color:#7a91aa] [border:1px_solid_#e4eaf3] rounded-[7px] min-h-[28px] py-[3px] px-[7px] [font:inherit] text-[9px] cursor-pointer"
                onClick={() =>
                  setReminder(
                    `\u06CC\u0627\u062F\u0622\u0648\u0631\u06CC \u0648\u0627\u062D\u062F ${formatNumber(debtor.unit)} \u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0634\u062F\u061B \u067E\u06CC\u0627\u0645\u06A9 \u0648\u0627\u0642\u0639\u06CC \u0627\u0631\u0633\u0627\u0644 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.`,
                  )
                }
                aria-label={`\u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u06CC\u0627\u062F\u0622\u0648\u0631\u06CC \u0648\u0627\u062D\u062F ${formatNumber(debtor.unit)}`}
              >
                <MessageSquareText size={14} aria-hidden="true" />
                یادآوری{debtor.reminders > 0 && ` (${formatNumber(debtor.reminders)})`}
              </button>
            </div>
          </div>
        ))}
      </div>
      {reminder && (
        <p
          className="text-[11px] py-[10px] px-3 rounded-[8px] [background:#edf5f0] text-[color:#408064]"
          role="status"
        >
          {reminder}
        </p>
      )}
      <p className="mt-3 text-[9px] text-[color:#929dac] leading-[1.9]">
        مبالغ به تومان است. یادآوری‌ها در این نسخه فقط پیش‌نمایش هستند.
      </p>
    </>
  );
}
