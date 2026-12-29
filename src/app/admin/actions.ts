"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { createSession, safeEqual, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { getResource, parseForm, profileFields } from "@/lib/resources";
import { slugify } from "@/lib/data";

export type FormState = { error?: string; ok?: string; redirectTo?: string; t?: number } | undefined;

// ---------- Auth ----------
export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";

  if (!adminEmail || !adminPassword) return { error: "ADMIN_EMAIL / ADMIN_PASSWORD belum di-set di environment." };

  const ok = safeEqual(email, adminEmail) && safeEqual(password, adminPassword);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Email atau password salah.", t: Date.now() };
  }
  const token = await createSession(email);
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);

  // Client menampilkan animasi sukses dulu, lalu pindah ke dashboard
  const next = String(fd.get("next") ?? "");
  return { ok: "Berhasil masuk", redirectTo: next.startsWith("/admin") ? next : "/admin" };
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// ---------- Profil ----------
export async function saveProfile(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  try {
    const data = parseForm(profileFields, fd) as never;
    await prisma.profile.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...(data as object) } });
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  return { ok: "Profil tersimpan." };
}

// ---------- CRUD generik ----------
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function delegate(model: string): any {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (prisma as any)[model];
}

export async function saveItem(resourceKey: string, id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const res = getResource(resourceKey);
  if (!res) return { error: "Resource tidak dikenal." };

  try {
    const data = parseForm(res.fields, fd);
    if (res.model === "project") {
      let slug = slugify(String(data.slug || data.title || ""));
      if (!slug) slug = `project-${Date.now()}`;
      const clash = await prisma.project.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
      if (clash) slug = `${slug}-${Date.now().toString(36)}`;
      data.slug = slug;
    }
    if (res.model === "skill") {
      data.level = Math.max(0, Math.min(100, Number(data.level)));
    }
    if (id) await delegate(res.model).update({ where: { id }, data });
    else await delegate(res.model).create({ data });
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  redirect(`/admin/${resourceKey}?saved=1`);
}

export async function deleteItem(resourceKey: string, id: number) {
  await requireAdmin();
  const res = getResource(resourceKey);
  if (!res) return;
  await delegate(res.model).delete({ where: { id } });
  revalidatePath("/", "layout");
}

/** Simpan urutan baru hasil geser: `ids` berisi semua data, dari yang paling atas. */
export async function reorderItems(resourceKey: string, ids: number[]): Promise<{ error?: string }> {
  await requireAdmin();
  const res = getResource(resourceKey);
  if (!res?.sortable || !Array.isArray(ids) || !ids.every(Number.isInteger)) return { error: "Urutan tidak valid." };

  try {
    const table = delegate(res.model);
    const rows: { id: number; order: number }[] = await table.findMany({ select: { id: true, order: true } });
    const now = new Map(rows.map((r) => [r.id, r.order]));
    if (ids.length !== rows.length || new Set(ids).size !== rows.length || !ids.every((id) => now.has(id))) {
      revalidatePath("/", "layout");
      return { error: "Data baru saja berubah di tempat lain. Daftar sudah dimuat ulang, silakan geser lagi." };
    }
    // mulai dari 1, supaya data baru (urutan 0) muncul paling atas
    const changed = ids.map((id, i) => ({ id, order: i + 1 })).filter((r) => now.get(r.id) !== r.order);
    await prisma.$transaction(changed.map((r) => table.update({ where: { id: r.id }, data: { order: r.order } })));
  } catch (e) {
    console.error(e);
    return { error: "Urutan gagal disimpan. Coba lagi." };
  }
  revalidatePath("/", "layout");
  return {};
}

// ---------- Pesan ----------
export async function toggleMessageRead(id: number, read: boolean) {
  await requireAdmin();
  await prisma.message.update({ where: { id }, data: { read } });
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(id: number) {
  await requireAdmin();
  await prisma.message.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

export async function deleteScore(id: number) {
  await requireAdmin();
  await prisma.score.deleteMany({ where: { id } });
  revalidatePath("/admin/scores");
}
