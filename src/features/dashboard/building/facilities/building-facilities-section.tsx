import { DoorOpen, Settings2, Warehouse } from "lucide-react";
import { BuildingSectionPreview, PreviewFeatureCard } from "../shared/building-section-preview";

export function BuildingFacilitiesSection() {
  return (
    <BuildingSectionPreview
      title="فضاها و امکانات"
      description="انباری‌ها، فضاهای مشترک و تجهیزات ساختمان در یک بخش مشخص"
      icon={Warehouse}
      actionLabel="افزودن فضا یا امکان"
      searchLabel="جست‌وجوی نام فضا یا تجهیزات"
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <PreviewFeatureCard
          title="انباری‌ها"
          description="اطلاعات انباری‌ها و واحد مرتبط با هرکدام در این قسمت قرار می‌گیرد."
          icon={Warehouse}
          fields={["شماره انباری", "موقعیت", "واحد مرتبط"]}
        />
        <PreviewFeatureCard
          title="فضاهای مشترک"
          description="فضاهای مشترک ساختمان و مشخصات هر فضا به‌صورت جدا دیده می‌شود."
          icon={DoorOpen}
          fields={["نام فضا", "محل قرارگیری", "توضیحات"]}
        />
        <PreviewFeatureCard
          title="تجهیزات ساختمان"
          description="مشخصات تجهیزات و تأسیسات ساختمان در یک فهرست مرتب قرار می‌گیرد."
          icon={Settings2}
          fields={["نام تجهیزات", "محل قرارگیری", "مشخصات"]}
        />
      </div>
    </BuildingSectionPreview>
  );
}
