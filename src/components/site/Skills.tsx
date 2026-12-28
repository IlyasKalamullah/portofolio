import type { Certificate, Skill } from "@prisma/client";
import { CertificatesSection } from "./CertificatesSection";
import { SectionTitle } from "./SectionTitle";
import { SkillsKeyboard } from "./SkillsKeyboard";
import { skillIcon } from "./skillIcons";

export function Skills({ skills }: { skills: Skill[] }) {
  if (!skills.length) return null;
  return (
    <section id="skills" className="scroll-mt-16 overflow-x-clip py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <SectionTitle title="Tools & teknologi yang saya kuasai" className="mb-10 sm:mb-12" />
        <SkillsKeyboard skills={skills.map((s) => ({ ...skillIcon(s.name), name: s.name, iconUrl: s.iconUrl, category: s.category, level: s.level }))} />
      </div>
    </section>
  );
}

export function Certificates({ certificates }: { certificates: Certificate[] }) {
  if (!certificates.length) return null;
  return (
    <section id="certificates" className="scroll-mt-16 overflow-x-clip py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <SectionTitle title="Sertifikat, organisasi & kegiatan" className="mb-10 sm:mb-12" />
        <CertificatesSection
          items={certificates.map((c) => ({
            id: c.id, type: c.type, title: c.title, issuer: c.issuer, date: c.date, role: c.role,
            description: c.description, credentialUrl: c.credentialUrl, imageUrl: c.imageUrl,
          }))}
        />
      </div>
    </section>
  );
}
