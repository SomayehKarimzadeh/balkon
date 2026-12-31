"use client";
import { useRef, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { LoaderCircle, Save } from "lucide-react";
import { userErrorMessage } from "@/lib/user-error-message";
import { normalizeDigits } from "@/features/auth/shared/validation";
import { PersianDateInput } from "@/components/ui/persian-date-input";
import { AdminModal } from "../shared/admin-modal";
import { TextField, SelectField } from "../shared/form-field";
import { QueryError } from "../shared/query-feedback";
import { localDateTime, validDateTime } from "../shared/date-time";
import { getSubscriptionPlans } from "../services/subscription-plans";
import { saveSubscription } from "../services/building-subscriptions";
import type { BuildingSubscription, SubscriptionInput } from "./building-subscription";

export function SubscriptionForm({
  buildingId,
  buildingName,
  subscription,
  onClose,
  onSaved,
}: {
  buildingId: string;
  buildingName: string;
  subscription?: BuildingSubscription;
  onClose: () => void;
  onSaved: () => void;
}) {
  const plans = useQuery({
    queryKey: ["admin", "subscription-plans"],
    queryFn: getSubscriptionPlans,
    retry: false,
    gcTime: 0,
  });
  const [start] = useState(() =>
    subscription ? localDateTime(subscription.startedAt) : localDateTime(),
  );
  const [end] = useState(() =>
    subscription?.expiresAt ? localDateTime(subscription.expiresAt) : "",
  );
  const [openEnded, setOpenEnded] = useState(!end);
  const [selectedPlanId, setSelectedPlanId] = useState(subscription?.plan.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const canChangeStart = !subscription || subscription.effectiveStatus === "scheduled";
  function dateTime(data: FormData, dateName: string, timeName: string) {
    const time = normalizeDigits(String(data.get(timeName) ?? ""));
    return `${String(data.get(dateName) ?? "")} ${/^\d{2}:\d{2}$/.test(time) ? `${time}:00` : time}`;
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    setError("");
    const data = new FormData(event.currentTarget);
    const input: SubscriptionInput = {};
    const startedAt = canChangeStart ? dateTime(data, "startedDate", "startedTime") : start;
    const expiresAt = openEnded ? null : dateTime(data, "expiresDate", "expiresTime");
    if (!validDateTime(startedAt) || (expiresAt !== null && !validDateTime(expiresAt))) {
      setError("تاریخ و ساعت شروع و پایان را کامل وارد کنید.");
      return;
    }
    if (expiresAt !== null && expiresAt <= startedAt) {
      setError("زمان پایان باید بعد از زمان شروع اشتراک باشد.");
      return;
    }
    if (canChangeStart) {
      const planId = String(data.get("planId") ?? "");
      if (!planId) {
        setError("یک پلن انتخاب کنید.");
        return;
      }
      if (!subscription || planId !== subscription.plan.id) input.planId = planId;
      if (!subscription || startedAt !== start) input.startedAt = startedAt;
    }
    if (!subscription || expiresAt !== (end || null)) input.expiresAt = expiresAt;
    const notes = String(data.get("notes") ?? "").trim() || null;
    if (!subscription || notes !== subscription.notes) input.notes = notes;
    if (!Object.keys(input).length) {
      setError("تغییری برای ذخیره وارد نشده است.");
      return;
    }
    pending.current = true;
    setBusy(true);
    try {
      await saveSubscription(buildingId, input, subscription?.id);
      onSaved();
    } catch (error) {
      setError(userErrorMessage(error instanceof Error ? error.message : null));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <AdminModal
      title={subscription ? "ویرایش اشتراک ساختمان" : "تخصیص پلن به ساختمان"}
      busy={busy}
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <div className="p-5">
          <p className="mb-5 rounded-xl bg-soft p-3 text-base font-bold leading-8 [overflow-wrap:anywhere]">
            {buildingName}
          </p>
          <p className="mb-4 text-sm leading-7 text-muted">
            ساعت‌ها به وقت تهران و با قالب ۲۴ساعته هستند؛ مانند ۰۹:۳۰.
          </p>
          {canChangeStart && plans.isError ? (
            <QueryError error={plans.error} onRetry={() => void plans.refetch()} />
          ) : (
            <fieldset
              disabled={busy || (canChangeStart && !plans.isSuccess)}
              className="grid min-w-0 gap-4 sm:grid-cols-2"
            >
              {canChangeStart ? (
                <>
                  <div className="sm:col-span-2">
                    <SelectField
                      label="پلن اشتراک"
                      name="planId"
                      required
                      value={selectedPlanId}
                      onChange={(event) => setSelectedPlanId(event.target.value)}
                    >
                      <option value="" disabled>
                        {plans.isPending ? "در حال دریافت پلن‌ها…" : "پلن را انتخاب کنید"}
                      </option>
                      {subscription &&
                        plans.data &&
                        !plans.data.some((plan) => plan.id === subscription.plan.id) && (
                          <option value={subscription.plan.id}>{subscription.plan.name}</option>
                        )}
                      {plans.data?.map((plan) => (
                        <option value={plan.id} key={plan.id}>
                          {plan.name}
                        </option>
                      ))}
                    </SelectField>
                    {plans.isSuccess && plans.data.length === 0 && (
                      <p role="status" className="mt-2 text-sm text-muted">
                        پلنی برای تخصیص در دسترس نیست.
                      </p>
                    )}
                  </div>
                  <PersianDateInput
                    name="startedDate"
                    label="تاریخ شروع"
                    defaultValue={start.slice(0, 10)}
                    required
                  />
                  <TextField
                    label="ساعت شروع (تهران)"
                    name="startedTime"
                    type="text"
                    inputMode="text"
                    maxLength={8}
                    placeholder="۰۹:۳۰:۰۰"
                    dir="ltr"
                    defaultValue={start.slice(11)}
                    required
                  />
                </>
              ) : (
                <p className="rounded-xl bg-info-soft p-3 text-sm leading-8 text-link sm:col-span-2">
                  پلن و زمان شروع این اشتراک پس از شروع قابل تغییر نیستند.
                </p>
              )}
              <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-soft p-3 text-base sm:col-span-2">
                <input
                  type="checkbox"
                  checked={openEnded}
                  onChange={(event) => setOpenEnded(event.target.checked)}
                  className="size-5 accent-brand"
                />
                بدون تاریخ پایان
              </label>
              {!openEnded && (
                <>
                  <PersianDateInput
                    name="expiresDate"
                    label="تاریخ پایان دسترسی"
                    defaultValue={end.slice(0, 10)}
                    required
                  />
                  <TextField
                    label="ساعت پایان (تهران)"
                    name="expiresTime"
                    type="text"
                    inputMode="text"
                    maxLength={8}
                    placeholder="۰۰:۰۰:۰۰"
                    dir="ltr"
                    defaultValue={end.slice(11) || "00:00:00"}
                    required
                  />
                  <p className="text-sm leading-7 text-muted sm:col-span-2">
                    از این تاریخ و ساعت، دسترسی‌های اشتراک پایان می‌یابد.
                  </p>
                </>
              )}
              <label className="grid min-w-0 gap-2 text-sm sm:col-span-2">
                یادداشت (اختیاری)
                <textarea
                  name="notes"
                  aria-label="یادداشت (اختیاری)"
                  defaultValue={subscription?.notes ?? ""}
                  maxLength={500}
                  rows={3}
                  className="min-w-0 rounded-xl border border-line bg-surface p-3 text-base"
                />
              </label>
            </fieldset>
          )}
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-danger-soft p-3 text-base leading-8 text-danger"
            >
              {error}
            </p>
          )}
        </div>
        <footer className="sticky bottom-0 flex flex-wrap gap-3 border-t border-line bg-surface p-4">
          <button
            type="submit"
            disabled={busy || (canChangeStart && (!plans.isSuccess || !plans.data.length))}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-bold text-white disabled:opacity-60"
          >
            {busy ? (
              <LoaderCircle size={19} className="motion-safe:animate-spin" aria-hidden="true" />
            ) : (
              <Save size={19} aria-hidden="true" />
            )}
            {busy ? "در حال ذخیره…" : subscription ? "ذخیره تغییرات" : "ثبت اشتراک"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-12 rounded-xl border border-line px-5 text-base"
          >
            انصراف
          </button>
        </footer>
      </form>
    </AdminModal>
  );
}
