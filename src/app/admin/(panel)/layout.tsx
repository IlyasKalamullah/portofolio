import { prisma } from "@/lib/prisma";
import { getProfile } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { Sidebar } from "@/components/admin/Sidebar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const [unread, profile] = await Promise.all([prisma.message.count({ where: { read: false } }), getProfile()]);
  return (
    <div className="dusk min-h-screen bg-ink text-zinc-100 lg:flex">
      <Sidebar unread={unread} email={session.email} name={profile.name} avatarUrl={profile.avatarUrl} />
      <main className="w-full min-w-0 flex-1"><div className="mx-auto max-w-6xl min-[1800px]:max-w-[92rem] has-[.cv-wide]:max-w-[92rem] px-4 py-8 sm:px-8 sm:py-12">{children}</div></main>
    </div>
  );
}
