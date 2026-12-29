"use server";

import { prisma } from "@/lib/prisma";
import { dict } from "@/lib/i18n";

export type ContactState = { ok?: boolean; error?: string } | undefined;

export async function sendMessage(_: ContactState, fd: FormData): Promise<ContactState> {
  // Honeypot anti-spam: field tersembunyi harus kosong
  if (String(fd.get("company") ?? "")) return { ok: true };

  const t = dict[fd.get("lang") === "en" ? "en" : "id"].contact;
  const name = String(fd.get("name") ?? "").trim().slice(0, 120);
  const email = String(fd.get("email") ?? "").trim().slice(0, 200);
  const subject = String(fd.get("subject") ?? "").trim().slice(0, 200);
  const message = String(fd.get("message") ?? "").trim().slice(0, 5000);

  if (!name || !email || !message) return { error: t.required };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: t.badEmail };

  try {
    await prisma.message.create({ data: { name, email, subject: subject || null, message } });
  } catch {
    return { error: t.failed };
  }
  return { ok: true };
}
