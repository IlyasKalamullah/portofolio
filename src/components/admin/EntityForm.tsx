"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import type { Field } from "@/lib/resources";
import type { FormState } from "@/app/admin/actions";
import { FieldInput } from "./FieldInput";
import { btnPrimary, panel } from "./ui";
import { useFormAction } from "@/lib/useFormAction";

export function EntityForm({
  fields,
  values,
  action,
  submitLabel = "Simpan",
}: {
  fields: Field[];
  values: Record<string, unknown>;
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  submitLabel?: string;
}) {
  const [state, onSubmit, pending] = useFormAction(action, undefined as FormState);
  const [dirty, setDirty] = useState(false);
  useEffect(() => { if (state?.ok) setDirty(false); }, [state]);

  // field yang punya `section` memulai kelompok baru
  const groups = fields.reduce<{ title?: string; fields: Field[] }[]>((all, f) => {
    if (f.section || !all.length) all.push({ title: f.section, fields: [] });
    all[all.length - 1].fields.push(f);
    return all;
  }, []);

  return (
    <form onSubmit={onSubmit} onChange={() => setDirty(true)}>
      <div className="space-y-4">
        {groups.map((g, i) => (
          <section key={i} className={`${panel} grid gap-x-10 gap-y-6 p-5 sm:p-8 xl:grid-cols-[12rem_minmax(0,1fr)]`}>
            <h2 className="font-display text-xl font-bold tracking-tight">{g.title}</h2>
            <div className="grid content-start gap-x-5 gap-y-6 sm:grid-cols-2">
              {g.fields.map((f) => (
                <div key={f.name} className={f.half ? "" : "sm:col-span-2"}>
                  <FieldInput field={f} value={values[f.name]} onTouch={() => setDirty(true)} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 mt-4 flex items-center justify-end gap-4 border-t border-white/10 bg-ink px-4 py-4 sm:-mx-8 sm:px-8">
        <p role="status" className="min-w-0 flex-1 text-sm">
          {state?.error && !pending ? <span className="text-red-400 light:text-red-700">{state.error}</span>
            : dirty ? <span className="text-zinc-400">Ada perubahan yang belum disimpan.</span>
            : state?.ok ? <span className="inline-flex items-center gap-2 text-accent"><Check size={16} aria-hidden /> {state.ok}</span> : null}
        </p>
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending && <Loader2 size={16} className="animate-spin" />}
          {pending ? "Menyimpan..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
