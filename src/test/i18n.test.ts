import { describe, expect, it } from "vitest";

import { isGapPrompt } from "@/lib/assistant";
import { translate } from "@/i18n";
import type { LanguageCode } from "@/types";

const translatedLanguages: Exclude<LanguageCode, "en">[] = ["sw", "fr", "es", "ar"];
const requiredKeys = [
  "Marketplace",
  "Please enter a positive quantity.",
  "Save allocation on this device",
  "No produce is reserved and no suppliers are notified.",
  "Page not found",
];

describe("PiHarvest localization", () => {
  it.each(translatedLanguages)(
    "%s resolves core screens, validation and demo labels",
    (language) => {
      for (const key of requiredKeys) {
        expect(translate(language, key)).not.toBe(key);
        expect(translate(language, key)).not.toBe(translate("en", key));
      }
    },
  );

  it("interpolates the remaining pool quantity at render time", () => {
    const result = translate("en", "Remaining gap: {kg} kg", { kg: 50 });
    expect(result).toContain("50");
    expect(result).not.toContain("{kg}");
  });

  it.each([
    "How much more produce fills the gap?",
    "Kiasi gani kingine kinahitajika kujaza pengo?",
    "Quelle quantité manque encore ?",
    "¿Cuánto falta para completar?",
    "كم المتبقي لإكمال الطلب؟",
  ])("recognizes the sample gap intent in every supported language: %s", (prompt) => {
    expect(isGapPrompt(prompt)).toBe(true);
  });

  it("does not treat an unrelated assistant prompt as a gap question", () => {
    expect(isGapPrompt("Help me create a sourcing request.")).toBe(false);
  });
});
