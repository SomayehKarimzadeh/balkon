"use client";
import { useRef, useState } from "react";
import { Building2, CheckCircle2, LoaderCircle, MapPin, Phone, UserRound } from "lucide-react";
import { userErrorMessage } from "@/lib/user-error-message";
import { AdminModal } from "../shared/admin-modal";
import { approveBuildingRequest } from "../services/building-requests";
import { requestDate } from "./request-date";
import type { BuildingRequest } from "./types";

export function ReviewRequestDialog({
  request,
  onClose,
  onApproved,
  onRefresh,
}: {
  request: BuildingRequest;
  onClose: () => void;
  onApproved: () => void;
  onRefresh: () => void;
}) {
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const approved =
    request.status?.replaceAll("أ", "ا").includes("تایید") || request.status?.includes("تأیید");
  async function approve() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await approveBuildingRequest(request.id);
      onApproved();
    } catch (error) {
      setError(userErrorMessage(error instanceof Error ? error.message : null));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <AdminModal title="بررسی درخواست ساختمان" busy={busy} onClose={onClose}>
      <div className="grid gap-5 p-4 sm:p-6">
        <div className="flex items-start gap-3 rounded-2xl bg-soft p-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-surface text-link">
            <Building2 size={25} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-bold [overflow-wrap:anywhere]">
              {request.building || "درخواست ثبت ساختمان"}
            </h3>
            {requestDate(request.date) && (
              <p className="mt-2 text-sm text-muted">ثبت درخواست: {requestDate(request.date)}</p>
            )}
            {request.status && (
              <p className="mt-2 text-sm font-semibold text-link">وضعیت فعلی: {request.status}</p>
            )}
          </div>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          {request.fullName && (
            <div>
              <dt className="flex items-center gap-2 text-sm text-muted">
                <UserRound size={18} aria-hidden="true" />
                متقاضی
              </dt>
              <dd className="mt-2 text-base font-bold [overflow-wrap:anywhere]">
                {request.fullName}
              </dd>
            </div>
          )}
          {request.position && (
            <div>
              <dt className="text-sm text-muted">سمت در ساختمان</dt>
              <dd className="mt-2 text-base">{request.position}</dd>
            </div>
          )}
          {request.mobile && (
            <div className="sm:col-span-2">
              <dt className="text-sm text-muted">ارتباط با متقاضی</dt>
              <dd>
                <a
                  href={/^09\d{9}$/.test(request.mobile) ? `tel:${request.mobile}` : undefined}
                  className="mt-2 inline-flex min-h-12 items-center gap-3 rounded-xl border border-line px-4 text-base font-semibold text-link"
                >
                  <Phone size={19} aria-hidden="true" />
                  <bdi dir="ltr">{request.mobile}</bdi>
                  <span>تماس</span>
                </a>
              </dd>
            </div>
          )}
          {request.address && (
            <div className="sm:col-span-2">
              <dt className="flex items-center gap-2 text-sm text-muted">
                <MapPin size={18} aria-hidden="true" />
                نشانی ساختمان
              </dt>
              <dd className="mt-2 text-base leading-8 [overflow-wrap:anywhere]">
                {request.address}
              </dd>
            </div>
          )}
          {requestDate(request.statusUpdatedAt) && (
            <div className="sm:col-span-2">
              <dt className="text-sm text-muted">آخرین تغییر وضعیت</dt>
              <dd className="mt-2 text-sm">{requestDate(request.statusUpdatedAt)}</dd>
            </div>
          )}
        </dl>
        {!approved && (
          <div className="rounded-xl border border-line bg-success-soft p-4 text-base leading-8 text-ink">
            <strong>این درخواست را تأیید می‌کنید؟</strong>
            <p className="mt-1 text-sm text-muted">
              پس از بررسی اطلاعات متقاضی، تأیید نهایی را بزنید.
            </p>
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="rounded-xl bg-danger-soft p-4 text-base leading-8 text-danger"
          >
            {error}
            <button
              type="button"
              onClick={onRefresh}
              disabled={busy}
              className="mt-2 flex min-h-12 items-center rounded-xl border border-line bg-surface px-4 text-sm font-bold text-link"
            >
              به‌روزرسانی فهرست
            </button>
          </div>
        )}
      </div>
      <footer className="sticky bottom-0 flex flex-wrap gap-3 border-t border-line bg-surface p-4 sm:px-6">
        {!approved && (
          <button
            type="button"
            onClick={() => void approve()}
            disabled={busy}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-base font-bold text-white shadow-sm disabled:opacity-60"
          >
            {busy ? (
              <LoaderCircle
                size={20}
                className="animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2 size={20} aria-hidden="true" />
            )}
            {busy ? "در حال تأیید…" : "تأیید نهایی درخواست"}
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className="min-h-12 rounded-xl border border-line px-5 text-base font-semibold text-link disabled:opacity-60"
        >
          بستن
        </button>
      </footer>
    </AdminModal>
  );
}
