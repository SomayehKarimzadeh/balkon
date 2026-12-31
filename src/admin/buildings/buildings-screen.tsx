"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Building2, Plus, RefreshCw } from "lucide-react";
import { PageLoading } from "@/components/ui/page-loading";
import { QueryError } from "../shared/query-feedback";
import { getBuildings } from "../services/buildings";
import { adminRoutes } from "../routes";
import { BuildingFilters } from "./building-filters";
import { BuildingList } from "./building-list";
import { CreateBuildingDialog } from "./create-building-dialog";
export function BuildingsScreen() {
  const router = useRouter();
  const client = useQueryClient();
  const [filters, setFilters] = useState("per_page=15");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const params = new URLSearchParams(filters);
  params.set("page", String(page));
  const search = params.toString();
  const query = useQuery({
    queryKey: ["admin", "buildings", search],
    queryFn: () => getBuildings(search),
    retry: false,
    gcTime: 0,
  });
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Building2 size={26} className="text-link" aria-hidden="true" />
            ساختمان‌ها
          </h1>
          <p className="mt-2 text-sm leading-7 text-muted">
            جست‌وجو، مشاهده مشخصات و مدیریت اشتراک ساختمان‌ها
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex min-h-12 items-center gap-2 rounded-xl bg-brand px-4 text-base font-bold text-white"
          >
            <Plus size={19} aria-hidden="true" />
            ثبت ساختمان
          </button>
          <button
            type="button"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
            className="flex min-h-12 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-link disabled:opacity-60"
          >
            <RefreshCw size={18} aria-hidden="true" />
            به‌روزرسانی
          </button>
        </div>
      </header>
      <BuildingFilters
        onApply={(params) => {
          setPage(1);
          setFilters(params.toString());
        }}
        busy={query.isFetching}
      />
      {query.isPending ? (
        <PageLoading message="در حال دریافت ساختمان‌ها" />
      ) : query.isError ? (
        <QueryError error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <>
          <p className="text-sm text-muted">
            {query.data.length.toLocaleString("fa-IR")} ساختمان در این صفحه
          </p>
          {query.data.length ? (
            <BuildingList items={query.data} />
          ) : (
            <p
              role="status"
              className="rounded-2xl border border-line bg-surface p-8 text-center text-base leading-8 text-muted"
            >
              {page > 1
                ? "این صفحه ساختمانی ندارد؛ به صفحه قبل برگردید."
                : "ساختمانی با این شرایط پیدا نشد."}
            </p>
          )}
          <nav
            aria-label="صفحه‌بندی ساختمان‌ها"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4"
          >
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="flex min-h-12 items-center gap-2 rounded-xl border border-line px-4 text-sm font-bold text-link disabled:opacity-40"
            >
              <ArrowRight size={18} aria-hidden="true" />
              صفحه قبل
            </button>
            <span className="text-base font-semibold">صفحه {page.toLocaleString("fa-IR")}</span>
            <button
              type="button"
              disabled={!query.data.length}
              onClick={() => setPage(page + 1)}
              className="flex min-h-12 items-center gap-2 rounded-xl border border-line px-4 text-sm font-bold text-link disabled:opacity-40"
            >
              بررسی صفحه بعد
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
          </nav>
        </>
      )}
      {creating && (
        <CreateBuildingDialog
          onClose={() => setCreating(false)}
          onCreated={(id) => {
            setCreating(false);
            void client.invalidateQueries({ queryKey: ["admin", "buildings"] });
            void client.invalidateQueries({ queryKey: ["admin", "dashboard"] });
            router.push(adminRoutes.building(id));
          }}
        />
      )}
    </>
  );
}
