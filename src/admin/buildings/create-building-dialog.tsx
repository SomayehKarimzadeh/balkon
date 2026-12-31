"use client";
import { useRef, useState, type FormEvent } from "react";
import { Building2, LoaderCircle } from "lucide-react";
import { normalizeDigits } from "@/features/auth/shared/validation";
import { userErrorMessage } from "@/lib/user-error-message";
import { AdminModal } from "../shared/admin-modal";
import { TextField, SelectField } from "../shared/form-field";
import { createBuilding } from "../services/buildings";
import { buildingTypes } from "./filter-options";
export function CreateBuildingDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await createBuilding({
        name: text("name"),
        nameEn: text("nameEn"),
        phone: normalizeDigits(text("phone")),
        type: Number(text("type")),
        city: text("city"),
        address: text("address"),
      });
      onCreated(result.id);
    } catch (error) {
      setError(userErrorMessage(error instanceof Error ? error.message : null));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <AdminModal title="ثبت ساختمان" busy={busy} onClose={onClose}>
      <form onSubmit={submit}>
        <fieldset disabled={busy} className="grid gap-4 p-5 sm:grid-cols-2">
          <TextField label="نام ساختمان" name="name" maxLength={200} required />
          <TextField
            label="نام انگلیسی ساختمان (یکتا)"
            name="nameEn"
            dir="ltr"
            maxLength={50}
            required
          />
          <TextField label="تلفن تماس" name="phone" type="tel" dir="ltr" maxLength={15} required />
          <SelectField label="نوع ساختمان" name="type" defaultValue="1">
            {buildingTypes.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
          <TextField label="شهر (اختیاری)" name="city" maxLength={100} />
          <label className="grid min-w-0 gap-2 text-sm sm:col-span-2">
            نشانی ساختمان (اختیاری)
            <textarea
              name="address"
              rows={3}
              maxLength={500}
              className="w-full min-w-0 rounded-xl border border-line bg-surface p-3 text-base"
            />
          </label>
        </fieldset>
        {error && (
          <p
            role="alert"
            className="mx-5 mb-4 rounded-xl bg-danger-soft p-3 text-base leading-8 text-danger"
          >
            {error}
          </p>
        )}
        <footer className="flex flex-wrap gap-3 border-t border-line p-4">
          <button
            type="submit"
            disabled={busy}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-base font-bold text-white disabled:opacity-60"
          >
            {busy ? (
              <LoaderCircle size={19} className="motion-safe:animate-spin" aria-hidden="true" />
            ) : (
              <Building2 size={19} aria-hidden="true" />
            )}
            {busy ? "در حال ثبت…" : "ثبت ساختمان"}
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
