"use client";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  Building2,
  CarFront,
  ChartNoAxesCombined,
  Layers3,
  UsersRound,
  Warehouse,
} from "lucide-react";
import type { PanelAccess } from "../shell/panel-access";
import { CurrentBuildingDetails } from "./current-building-details";
import { CurrentBuildingSchematic } from "./current-building-schematic";
import { BuildingStructureSection } from "./structure/building-structure-section";
import { BuildingResidentsSection } from "./residents/building-residents-section";
import { BuildingParkingSection } from "./parking/building-parking-section";
import { BuildingFacilitiesSection } from "./facilities/building-facilities-section";

const sections = [
  { key: "profile", label: "مشخصات ساختمان", icon: Building2 },
  { key: "structure", label: "بلوک‌ها و طبقات", icon: Layers3 },
  { key: "residents", label: "واحدها و ساکنان", icon: UsersRound },
  { key: "parking", label: "پارکینگ و خودروها", icon: CarFront },
  { key: "facilities", label: "فضاها و امکانات", icon: Warehouse },
] as const;
type BuildingSection = (typeof sections)[number]["key"];

export function BuildingWorkspace({
  contextCode,
  access,
  statistics,
  children,
}: {
  contextCode: string;
  access: PanelAccess;
  statistics?: ReactNode;
  children?: ReactNode;
}) {
  const [selected, setSelected] = useState<BuildingSection>("profile");
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function navigateWithKeyboard(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex = index;
    if (event.key === "ArrowLeft") nextIndex = (index + 1) % sections.length;
    else if (event.key === "ArrowRight")
      nextIndex = (index - 1 + sections.length) % sections.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = sections.length - 1;
    else return;
    event.preventDefault();
    setSelected(sections[nextIndex].key);
    buttons.current[nextIndex]?.focus();
  }

  return (
    <div className="grid min-w-0 gap-5">
      <div
        role="tablist"
        aria-label="بخش‌های ساختمان"
        className="grid min-w-0 grid-cols-2 gap-2 rounded-2xl border border-line bg-surface p-2 shadow-sm sm:grid-cols-3 sm:p-3 xl:grid-cols-5"
      >
        {sections.map(({ key, label, icon: Icon }, index) => (
          <button
            key={key}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            id={`${id}-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={selected === key}
            aria-controls={`${id}-panel-${key}`}
            tabIndex={selected === key ? 0 : -1}
            onClick={() => setSelected(key)}
            onKeyDown={(event) => navigateWithKeyboard(event, index)}
            className={`flex min-h-20 min-w-0 items-center justify-start gap-2 rounded-xl border border-transparent px-3 py-3 text-start text-base font-semibold leading-7 text-muted transition-colors aria-[selected=false]:hover:border-line aria-[selected=false]:hover:bg-soft aria-selected:border-brand aria-selected:bg-brand aria-selected:text-white aria-selected:shadow-md ${key === "facilities" ? "max-sm:col-span-2 max-sm:min-h-16" : ""}`}
          >
            <span
              className={`grid size-9 shrink-0 place-items-center rounded-xl ${selected === key ? "bg-white/15 text-white" : "bg-soft text-link"}`}
            >
              <Icon size={21} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0">{label}</span>
          </button>
        ))}
      </div>
      {sections.map(({ key }) => (
        <div
          key={key}
          id={`${id}-panel-${key}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${key}`}
          hidden={selected !== key}
          tabIndex={0}
          className={
            selected === key
              ? "grid min-w-0 gap-4 rounded-2xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-link"
              : "hidden"
          }
        >
          {selected === key && key === "profile" && (
            <>
              <CurrentBuildingDetails
                contextCode={contextCode}
                additionalDetailsPlanActive={access.additionalBuildingDetailsPlan}
                additionalDetailsAllowed={access.additionalBuildingDetails}
              />
              <CurrentBuildingSchematic
                contextCode={contextCode}
                allowed={access.buildingSchematic}
              />
              {statistics && (
                <details className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
                  <summary className="min-h-12 cursor-pointer text-base font-bold text-ink">
                    <span className="ms-2 inline-flex items-center gap-2 align-middle">
                      <ChartNoAxesCombined size={20} aria-hidden="true" />
                      آمار و وضعیت ساختمان
                    </span>
                  </summary>
                  <div className="mt-4 border-t border-line pt-4">{statistics}</div>
                </details>
              )}
              {children}
            </>
          )}
          {selected === key && key === "structure" && <BuildingStructureSection />}
          {selected === key && key === "residents" && <BuildingResidentsSection />}
          {selected === key && key === "parking" && <BuildingParkingSection />}
          {selected === key && key === "facilities" && <BuildingFacilitiesSection />}
        </div>
      ))}
    </div>
  );
}
