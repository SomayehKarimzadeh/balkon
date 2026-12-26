import { ArrowLeft } from "lucide-react";
import { RoleSelectionTrigger } from "@/features/auth/role-selection-trigger";
import styles from "@/features/auth/role-selection.module.css";

export function RolePreview() {
  return (
    <section className={styles.preview} aria-labelledby="role-preview-title">
      <div>
        <h2 id="role-preview-title">بعد از ورود چه می‌بینید؟</h2>
        <p>نقش را انتخاب کنید و پنل نمایشی مخصوص آن را ببینید.</p>
      </div>
      <RoleSelectionTrigger className={styles.previewButton}>
        پیش‌نمایش انتخاب نقش <ArrowLeft size={16} aria-hidden="true" />
      </RoleSelectionTrigger>
    </section>
  );
}
