import { Home, homeMetadata } from "@/components/pages/Home";

// Halaman di-cache agar cepat; otomatis diperbarui setiap kali data disimpan di admin
export const revalidate = 3600;
export const generateMetadata = () => homeMetadata("en");

export default function Page() {
  return <Home lang="en" />;
}
