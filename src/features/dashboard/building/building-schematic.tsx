import { Building2, House, Layers3, UserRound, UsersRound } from "lucide-react";
import type { BuildingUnit } from "@/types/current-building";
import { countText } from "@/lib/dashboard-metrics";

const occupancy = {
  owner: { label: "مالک", Icon: UserRound, tone: "bg-info-soft text-link" },
  tenant: { label: "مستأجر", Icon: UsersRound, tone: "bg-success-soft text-success" },
  vacant: { label: "خالی", Icon: House, tone: "bg-soft text-muted" },
};

function blocksFrom(units: BuildingUnit[]) {
  const groups = new Map<
    string,
    { name: string | null; unitCount: number; floors: Map<number | null, BuildingUnit[]> }
  >();
  for (const unit of units) {
    const key = unit.block?.id ?? "unassigned";
    let block = groups.get(key);
    if (!block) {
      block = { name: unit.block?.name ?? null, unitCount: 0, floors: new Map() };
      groups.set(key, block);
    }
    const floor = block.floors.get(unit.floor) ?? [];
    floor.push(unit);
    block.floors.set(unit.floor, floor);
    block.unitCount += 1;
  }
  return [...groups.entries()].sort(([, first], [, second]) =>
    (first.name ?? "").localeCompare(second.name ?? "", "fa", { numeric: true }),
  );
}
function floorName(floor: number | null) {
  if (floor === null) return "طبقه ثبت نشده";
  if (floor === 0) return "همکف";
  return floor < 0 ? `زیرزمین ${countText(-floor)}` : `طبقه ${countText(floor)}`;
}
function localDigits(value: string) {
  return value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}
function unitsByNumber(units: BuildingUnit[]) {
  return [...units].sort((first, second) =>
    first.number.localeCompare(second.number, "fa", { numeric: true }),
  );
}

export function BuildingSchematic({
  units,
  unitCount,
}: {
  units: BuildingUnit[];
  unitCount: number | null;
}) {
  const blocks = blocksFrom(units);
  const complete = unitCount !== null && unitCount === units.length;
  return (
    <section
      id="unit-list"
      aria-label="شماتیک ساختمان"
      className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base! font-bold text-ink">
            <Layers3 size={21} className="text-link" aria-hidden="true" />
            شماتیک ساختمان
          </h2>
          <p className="mt-2 text-sm leading-7 text-muted">
            چیدمان واحدها به تفکیک بلوک، طبقه و وضعیت سکونت
          </p>
        </div>
        <span className="rounded-lg bg-soft px-3 py-1 text-sm text-muted">
          {countText(units.length)} واحد در این نما
        </span>
      </header>
      {!units.length ? (
        <p role="status" className="mt-4 rounded-xl bg-soft p-4 text-sm leading-7 text-muted">
          {unitCount === 0
            ? "هنوز واحدی برای این ساختمان ثبت نشده است."
            : "نمای واحدها در دسترس نیست."}
        </p>
      ) : (
        <>
          <div
            aria-label="راهنمای وضعیت سکونت"
            className="my-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-line py-3 text-sm text-muted"
          >
            {Object.entries(occupancy).map(([key, { label, Icon, tone }]) => (
              <span key={key} className="inline-flex items-center gap-2">
                <span className={`grid size-7 place-items-center rounded-lg ${tone}`}>
                  <Icon size={16} aria-hidden="true" />
                </span>
                {label}
              </span>
            ))}
          </div>
          {!complete && (
            <p className="mb-4 text-sm leading-7 text-muted">
              این نما بر اساس واحدهای دریافتی است؛ کامل‌بودن آن نسبت به همه واحدهای ساختمان تأیید
              نشده است.
            </p>
          )}
          <div className="grid min-w-0 gap-4 md:grid-cols-[repeat(auto-fit,minmax(230px,1fr))]">
            {blocks.map(([key, block]) => (
              <section
                key={key}
                aria-label={block.name ? `بلوک ${localDigits(block.name)}` : "بلوک ثبت نشده"}
                className="min-w-0 overflow-hidden rounded-2xl border border-line bg-soft/50"
              >
                <header className="flex items-center justify-between gap-2 border-b border-line bg-info-soft/50 px-3 py-4 sm:px-4">
                  <h3 className="flex items-center gap-2 text-base font-bold text-ink">
                    <Building2 size={20} className="shrink-0 text-link" aria-hidden="true" />
                    {block.name ? `بلوک ${localDigits(block.name)}` : "بلوک ثبت نشده"}
                  </h3>
                  <span className="shrink-0 text-sm text-muted">
                    {countText(block.unitCount)} واحد
                  </span>
                </header>
                {[...block.floors.entries()]
                  .sort(([first], [second]) => {
                    if (first === null) return second === null ? 0 : 1;
                    if (second === null) return -1;
                    return second - first;
                  })
                  .map(([floor, floorUnits]) => (
                    <div
                      key={floor ?? "unknown"}
                      className="border-b border-line p-3 last:border-b-0 sm:p-4"
                    >
                      <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted">
                        <Layers3 size={16} aria-hidden="true" />
                        {floorName(floor)}
                      </h4>
                      <ul className="grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-2">
                        {unitsByNumber(floorUnits).map((unit) => {
                          const state =
                            unit.occupancy && Object.hasOwn(occupancy, unit.occupancy)
                              ? occupancy[unit.occupancy as keyof typeof occupancy]
                              : null;
                          const Icon = state?.Icon ?? House;
                          return (
                            <li
                              key={unit.id}
                              aria-label={`واحد ${localDigits(unit.number)}`}
                              className="min-w-0 rounded-xl border border-line bg-surface p-3 shadow-xs"
                            >
                              <strong className="block text-base font-bold text-ink [overflow-wrap:anywhere]">
                                واحد {localDigits(unit.number)}
                              </strong>
                              <span
                                className={`mt-2 inline-flex max-w-full items-center gap-1 rounded-lg px-2 py-1 text-sm ${state?.tone ?? "bg-warning-soft text-warning"}`}
                              >
                                <Icon size={14} className="shrink-0" aria-hidden="true" />
                                {state?.label ?? "نامشخص"}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
              </section>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
