"use client";

import { useRef, useState } from "react";
import { FileText, ImageUp, Loader2, X } from "lucide-react";
import { isPdf } from "@/lib/file";
import type { Field } from "@/lib/resources";
import { btnGhost, inputCls } from "./ui";


export function FieldInput({ field, value, onTouch }: { field: Field; value: unknown; onTouch?: () => void }) {
  const id = `f-${field.name}`;

  if (field.type === "checkbox") {
    return (
      <label htmlFor={id} className="flex h-full min-h-11 cursor-pointer items-center justify-between gap-4 text-[.95rem] text-zinc-200">
        {field.label}
        <input id={id} name={field.name} type="checkbox" role="switch" defaultChecked={Boolean(value)} className="admin-switch" />
      </label>
    );
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-zinc-300">
        {field.label} {field.required && <span className="font-normal text-zinc-500">(wajib)</span>}
      </label>
      {field.type === "textarea" ? (
        <textarea id={id} name={field.name} rows={field.name === "content" || field.name === "bio" ? 8 : 4} defaultValue={(value as string) ?? ""} placeholder={field.placeholder} required={field.required} className={inputCls} />
      ) : field.type === "image" ? (
        <ImageField id={id} name={field.name} initial={(value as string) ?? ""} onTouch={onTouch} />
      ) : field.type === "select" ? (
        <select id={id} name={field.name} defaultValue={(value as string) ?? ""} className={inputCls}>
          {!field.required && <option value="">—</option>}
          {field.options?.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          name={field.name}
          type={field.type === "tags" || field.type === "url" ? "text" : field.type}
          defaultValue={field.type === "tags" ? ((value as string[]) ?? []).join(", ") : ((value as string | number) ?? "")}
          placeholder={field.placeholder}
          required={field.required}
          className={inputCls}
        />
      )}
      {field.help && <p className="text-sm text-zinc-500">{field.help}</p>}
    </div>
  );
}

function ImageField({ id, name, initial, onTouch }: { id: string; name: string; initial: string; onTouch?: () => void }) {
  const [url, setUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(original: File) {
    setBusy(true);
    setErr("");
    try {
      const file = await compressImage(original);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload gagal");
      setUrl(json.url);
      onTouch?.();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="relative flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink-700 sm:h-32 sm:w-48">
        {url ? (
          <>
            {isPdf(url) ? (
              <a href={url} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 text-xs text-zinc-300 hover:text-accent">
                <FileText size={28} /> Lihat PDF
              </a>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img loading="lazy" decoding="async" src={url} alt="" className="h-full w-full object-cover" />
            )}
            <button type="button" onClick={() => { setUrl(""); onTouch?.(); }} className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full bg-black/75 text-[#fff] hover:bg-black" aria-label="Hapus gambar">
              <X size={16} />
            </button>
          </>
        ) : (
          <span className="text-sm text-zinc-500">Belum ada gambar</span>
        )}
      </div>
      <div className="flex-1 space-y-2">
        <input id={id} name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://... atau unggah gambar / PDF" className={inputCls} />
        <input ref={fileRef} type="file" accept="image/*,application/pdf" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className={btnGhost}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <ImageUp size={14} />}
          {busy ? "Mengunggah..." : "Unggah file"}
        </button>
        {err && <p className="text-sm text-red-400 light:text-red-700">{err}</p>}
      </div>
    </div>
  );
}

/**
 * Perkecil & kompres foto di browser sebelum di-upload (maks. 1920px, WebP/JPEG).
 * File kecil, SVG, GIF, dan PDF dikirim apa adanya.
 */
async function compressImage(file: File, maxDim = 1920, quality = 0.82): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 300 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const toBlob = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
    let blob = await toBlob("image/webp");
    if (!blob || blob.type !== "image/webp") blob = await toBlob("image/jpeg");
    if (!blob || blob.size >= file.size) return file;
    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + ext, { type: blob.type });
  } catch {
    return file;
  }
}
