import { ArrowLeft } from "lucide-react";
import { RoleSelectionTrigger } from "@/features/auth/roles/role-selection-trigger";
export function RolePreview() {
  return (
    <section
      className="flex flex-wrap items-center justify-between gap-[17px] max-w-[880px] py-5 px-6 [margin:0_auto_25px] [border:1px_solid_var(--line)] rounded-[12px] [background:var(--canvas)] [&_h2]:text-[17px] [&_h2]:[font-weight:650] [&_h2]:tracking-[0] [&_p]:text-muted [&_p]:text-[11px] [&_p]:mt-1 [&_p]:leading-[2] max-[521px]:p-[18px]"
      aria-labelledby="role-preview-title"
    >
      <div>
        <h2 id="role-preview-title">بعد از ورود چه می‌بینید؟</h2>
        <p>نقش را انتخاب کنید و پنل نمایشی مخصوص آن را ببینید.</p>
      </div>
      <RoleSelectionTrigger className="min-h-[44px] py-[10px] px-[15px] inline-flex items-center justify-center gap-2 [border:1px_solid_var(--line)] rounded-[8px] bg-surface text-[color:var(--brand-strong)] text-[11px] [font-weight:550] max-[521px]:w-full">
        پیش‌نمایش انتخاب نقش <ArrowLeft size={16} aria-hidden="true" />
      </RoleSelectionTrigger>
    </section>
  );
}
