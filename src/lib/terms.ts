// Kamus tetap Indonesia → Inggris untuk tanggal, jenjang, dan jenis pekerjaan (tanpa mesin terjemah). Dipakai website dan CV.
const MONTHS: [RegExp, string][] = [
  [/\bjanuari\b/gi, "Jan"], [/\bfebruari\b/gi, "Feb"], [/\bmaret\b/gi, "Mar"], [/\bapril\b/gi, "Apr"],
  [/\bmei\b/gi, "May"], [/\bjuni\b/gi, "Jun"], [/\bjuli\b/gi, "Jul"], [/\bagustus\b|\bagus\b|\bagu\b|\bags\b|\bagt\b/gi, "Aug"],
  [/\bseptember\b/gi, "Sep"], [/\boktober\b|\bokt\b/gi, "Oct"], [/\bnovember\b/gi, "Nov"], [/\bdesember\b|\bdes\b/gi, "Dec"],
  [/\bsekarang\b|\bsaat ini\b/gi, "Present"],
];
const DEGREES: Record<string, string> = {
  s1: "Bachelor's Degree", s2: "Master's Degree", s3: "Doctoral Degree", d1: "Diploma (D1)", d2: "Diploma (D2)",
  d3: "Associate Degree (D3)", d4: "Bachelor of Applied Science (D4)", sma: "Senior High School", smk: "Vocational High School",
  ma: "Senior High School", smp: "Junior High School",
};
const JOB_TYPES: Record<string, string> = {
  kontrak: "Contract", organisasi: "Organization", magang: "Internship", "paruh waktu": "Part-time", "penuh waktu": "Full-time",
  "pekerja lepas": "Freelance", relawan: "Volunteer", sukarelawan: "Volunteer",
};
export const dateEn = (s: string) => MONTHS.reduce((acc, [re, en]) => acc.replace(re, en), s);
export const degreeEn = (s: string): string | null => DEGREES[s.toLowerCase().replace(/[^a-z0-9]/g, "")] ?? null;
export const jobTypeEn = (s: string) => JOB_TYPES[s.toLowerCase()] ?? s;
