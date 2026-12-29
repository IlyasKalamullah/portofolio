import { ProjectPage, projectMetadata } from "@/components/pages/ProjectPage";

type Props = { params: Promise<{ slug: string }> };

// Halaman di-cache agar cepat; otomatis diperbarui setiap kali data disimpan di admin
export const revalidate = 3600;
// Halaman proyek dibuat saat pertama dibuka, lalu di-cache
export const generateStaticParams = () => [];
export const generateMetadata = async ({ params }: Props) => projectMetadata("id", (await params).slug);

export default async function Page({ params }: Props) {
  return <ProjectPage lang="id" slug={(await params).slug} />;
}
