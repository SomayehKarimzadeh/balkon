import { Building2, Layers3 } from "lucide-react";
import { BuildingSectionPreview, PreviewFeatureCard } from "../shared/building-section-preview";

export function BuildingStructureSection() {
  return (
    <BuildingSectionPreview
      title="بلوک‌ها و طبقات"
      description="ساختار ساختمان، از بلوک تا طبقه و واحدهای هر طبقه"
      icon={Layers3}
      actionLabel="افزودن بلوک"
      searchLabel="جست‌وجوی بلوک یا طبقه"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <PreviewFeatureCard
          title="بلوک‌های ساختمان"
          description="بلوک‌ها در این قسمت قرار می‌گیرند. با انتخاب هر بلوک، طبقات آن را می‌بینید."
          icon={Building2}
          fields={["نام بلوک", "طبقات", "واحدهای بلوک"]}
        />
        <PreviewFeatureCard
          title="طبقات هر بلوک"
          description="چیدمان طبقات و دسترسی به واحدهای هر طبقه در یک مسیر مشخص قرار می‌گیرد."
          icon={Layers3}
          fields={["شماره طبقه", "بلوک مرتبط", "واحدهای طبقه"]}
        />
      </div>
    </BuildingSectionPreview>
  );
}
