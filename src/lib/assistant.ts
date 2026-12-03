/** Deterministic sample-assistant intent detection; no AI or network call. */
const gapTerms = [
  "gap",
  "more",
  "pengo",
  "zaidi",
  "kingine",
  "manque",
  "reste",
  "plus",
  "falta",
  "faltan",
  "más",
  "restante",
  "الفجوة",
  "المتبقي",
  "المزيد",
  "ينقص",
];

export function isGapPrompt(prompt: string): boolean {
  const normalized = prompt.trim().toLocaleLowerCase();
  return gapTerms.some((term) => normalized.includes(term));
}
