import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getSession } from "@/lib/session";
import { getProfile } from "@/lib/data";
import { SceneImage } from "@/components/site/SceneImage";
import { LoginScene } from "./LoginScene";

export const dynamic = "force-dynamic";
export const metadata = { title: "Login Admin" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  // Sudah login → langsung ke dashboard. Kecuali saat render ulang dari aksi login,
  // supaya animasi "Berhasil" sempat tampil sebelum pindah halaman.
  const fromLoginAction = (await headers()).has("next-action");
  if (!fromLoginAction && (await getSession())) redirect("/admin");
  const { next } = await searchParams;
  const profile = await getProfile().catch(() => null);

  return (
    <div className="dusk">
      <LoginScene
        next={next ?? ""}
        firstName={profile?.name.split(" ")[0] ?? ""}
        back={<>
          <div className="login-layer" style={{ "--k": .3 } as React.CSSProperties}><SceneImage name="sky" first /></div>
          <div className="login-layer" style={{ "--k": .8 } as React.CSSProperties}><div className="hero-clouds hero-clouds-far" /><div className="hero-clouds hero-clouds-near" /></div>
        </>}
        front={<>
          <div className="login-layer" style={{ "--k": 1.8 } as React.CSSProperties}><SceneImage name="hill" first /></div>
          <div className="login-layer" style={{ "--k": 3.2 } as React.CSSProperties}><SceneImage name="front" /></div>
        </>}
      />
    </div>
  );
}
