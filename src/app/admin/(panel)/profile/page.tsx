import { getProfile } from "@/lib/data";
import { profileFields } from "@/lib/resources";
import { saveProfile } from "@/app/admin/actions";
import { EntityForm } from "@/components/admin/EntityForm";
import { PageHeader } from "@/components/admin/PageHeader";

export const metadata = { title: "Profil" };

export default async function ProfilePage() {
  const profile = await getProfile();
  return (
    <>
      <PageHeader title="Profil" desc="Data diri, kontak, dan media sosial yang tampil di halaman utama." />
      <EntityForm fields={profileFields} values={profile as unknown as Record<string, unknown>} action={saveProfile} submitLabel="Simpan profil" />
    </>
  );
}
