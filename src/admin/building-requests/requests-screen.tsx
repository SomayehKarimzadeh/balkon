"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ClipboardList, RefreshCw, Search } from "lucide-react";
import { normalizeAdminDigits } from "../auth/validation";
import { userErrorMessage } from "@/lib/user-error-message";
import { getBuildingRequests } from "../services/building-requests";
import { BuildingRequestList } from "./request-list";
import { ReviewRequestDialog } from "./review-request-dialog";
import type { BuildingRequest } from "./types";
function searchable(value: string) {
  return normalizeAdminDigits(value)
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک")
    .replace(/[\s\u200c]+/g, "")
    .toLowerCase();
}
export function BuildingRequestsScreen() {
  const query = useQuery({
    queryKey: ["admin", "building-requests"],
    queryFn: getBuildingRequests,
    retry: false,
    gcTime: 0,
    staleTime: 30000,
  });
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<BuildingRequest | null>(null);
  const [notice, setNotice] = useState("");
  const client = useQueryClient();
  const term = searchable(search);
  const filtered = query.data?.filter((item) =>
    searchable(
      [item.fullName, item.mobile, item.building, item.position, item.address]
        .filter(Boolean)
        .join(" "),
    ).includes(term),
  );
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <div>
          <h1 className="text-2xl font-extrabold">درخواست‌های ثبت ساختمان</h1>
          <p className="mt-2 text-sm leading-7 text-muted">
            اطلاعات متقاضی را بررسی کنید، تماس بگیرید و درخواست را تأیید کنید.
          </p>
        </div>
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-info-soft text-link">
          <ClipboardList size={28} aria-hidden="true" />
        </span>
      </header>
      {notice && (
        <p
          role="status"
          className="flex items-center gap-3 rounded-xl bg-success-soft p-4 text-base font-semibold text-success"
        >
          <CheckCircle2 size={23} aria-hidden="true" />
          {notice}
        </p>
      )}
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-surface p-4">
        <label className="grid min-w-0 flex-1 gap-2 text-sm font-medium">
          جست‌وجوی متقاضی یا ساختمان
          <span className="flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-muted">
            <Search size={19} className="shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-h-12 w-full min-w-0 bg-transparent text-base text-ink outline-none"
            />
          </span>
        </label>
        <button
          type="button"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-link disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={query.isFetching ? "animate-spin" : undefined}
            aria-hidden="true"
          />{" "}
          به‌روزرسانی
        </button>
      </div>
      {query.isPending ? (
        <p
          role="status"
          className="rounded-xl border border-line bg-surface p-5 text-base text-muted"
        >
          در حال دریافت درخواست‌ها…
        </p>
      ) : query.isError ? (
        <div role="alert" className="rounded-xl bg-danger-soft p-5 text-base leading-8 text-danger">
          {userErrorMessage(query.error.message)}
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="mt-3 flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-link"
          >
            <RefreshCw size={18} aria-hidden="true" /> تلاش دوباره
          </button>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted">
            {term
              ? `نمایش ${filtered!.length.toLocaleString("fa-IR")} مورد از ${query.data.length.toLocaleString("fa-IR")} درخواست`
              : `${query.data.length.toLocaleString("fa-IR")} درخواست دریافت‌شده`}
          </p>
          {filtered!.length ? (
            <BuildingRequestList
              items={filtered!}
              onReview={(item) => {
                setNotice("");
                setSelected(item);
              }}
            />
          ) : (
            <section
              role="status"
              className="rounded-2xl border border-line bg-surface p-8 text-center"
            >
              <ClipboardList size={32} className="mx-auto mb-3 text-muted" aria-hidden="true" />
              <p className="text-base text-muted">
                {term
                  ? "درخواستی با این مشخصات پیدا نشد."
                  : "هنوز درخواستی برای ثبت ساختمان وجود ندارد."}
              </p>
            </section>
          )}
        </>
      )}
      {selected && (
        <ReviewRequestDialog
          key={selected.id}
          request={selected}
          onClose={() => setSelected(null)}
          onRefresh={() => {
            setSelected(null);
            void query.refetch();
          }}
          onApproved={() => {
            setSelected(null);
            setNotice("درخواست متقاضی با موفقیت تأیید شد.");
            void query.refetch();
            void client.invalidateQueries({ queryKey: ["admin", "dashboard"] });
          }}
        />
      )}
    </>
  );
}
