import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PageTitle, Field, inputClass } from "@/components/piharvest/shared";
import { LocationSelect, UnitSelect } from "@/features/forms";
import { usePersona } from "@/lib/selectors";
import { useDemoState, resetDemoState } from "@/lib/demoState";
import { updateProfile, updatePreferences, setRole } from "@/lib/actions";
import { useI18n, languages, setLanguage } from "@/i18n";
import type { LanguageCode, Preferences, LocationId } from "@/types";
export function Settings() {
  const { t, language } = useI18n();
  const me = usePersona();
  const state = useDemoState();
  const [name, setName] = useState(me.name);
  const [location, setLocation] = useState<LocationId>(me.locationId);
  const [reset, setReset] = useState(false);
  const [help, setHelp] = useState(false);
  useEffect(() => {
    setName(me.name);
    setLocation(me.locationId);
  }, [me.id, me.name, me.locationId]);
  function toggle(key: keyof Preferences, label: string) {
    return (
      <label className="flex items-center justify-between gap-4 border-b py-4 text-sm" key={key}>
        {t(label)}
        <Switch
          checked={Boolean(state.preferences[key])}
          onCheckedChange={(v) => updatePreferences({ [key]: v })}
          aria-label={t(label)}
        />
      </label>
    );
  }
  return (
    <>
      <PageTitle title="Settings" />
      <div className="grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="mb-5 text-2xl">{t("Profile")}</h2>
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              updateProfile(me.id, { name: name.trim(), locationId: location });
              toast.success(t("Saved on this device"));
            }}
          >
            <Field label="Name">
              <input
                required
                className={inputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <Field label="Location">
              <LocationSelect value={location} onChange={setLocation} />
            </Field>
            <Button type="submit">{t("Save")}</Button>
          </form>
          <h2 className="mb-5 mt-8 text-2xl">{t("Preferred language")}</h2>
          <select
            className={inputClass}
            aria-label={t("Language settings")}
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
          >
            {Object.entries(languages).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
          <div className="mt-5 flex gap-2">
            <Button
              variant={state.role === "farmer" ? "default" : "outline"}
              onClick={() => setRole("farmer")}
            >
              {t("Farmer")}
            </Button>
            <Button
              variant={state.role === "buyer" ? "default" : "outline"}
              onClick={() => setRole("buyer")}
            >
              {t("Buyer")}
            </Button>
          </div>
          <div className="mt-6">
            <Field label="Default unit">
              <UnitSelect
                value={state.preferences.defaultUnit}
                onChange={(v) => updatePreferences({ defaultUnit: v })}
              />
            </Field>
          </div>
          <h2 className="mb-3 mt-8 text-2xl">{t("Privacy")}</h2>
          {toggle("showProfilePublicly", "Public profile")}
          {toggle("shareLocation", "Share location")}
          <p className="mt-3 text-xs text-muted-foreground">
            {t("Local preferences only — no profile is published.")}
          </p>
        </section>
        <section>
          <h2 className="mb-3 text-2xl">{t("Notification preferences")}</h2>
          {toggle("notifyMatches", "Smart Match")}
          {toggle("notifyMessages", "Messages")}
          {toggle("notifyTrades", "My Trades")}
          <p className="mt-3 text-xs text-muted-foreground">
            {t("Preferences only — no notifications are sent.")}
          </p>
          <h2 className="mb-3 mt-8 text-2xl">{t("Accessibility")}</h2>
          {toggle("largeText", "Large text")}
          {toggle("reduceMotion", "Reduce motion")}
          {toggle("highContrast", "High contrast")}
          {toggle("autoTranslate", "Sample translation")}
          <div className="mt-8 space-y-4 border-t pt-6">
            <Button variant="outline" onClick={() => setHelp(true)}>
              {t("Help")}
            </Button>
            <p className="text-sm text-muted-foreground">
              {t("All demo changes are saved on this device. Reset restores sample records.")}
            </p>
            <Button variant="destructive" onClick={() => setReset(true)}>
              {t("Reset demo data")}
            </Button>
          </div>
        </section>
      </div>
      <Dialog open={reset} onOpenChange={setReset}>
        <DialogContent>
          <DialogTitle>{t("Reset demo data")}?</DialogTitle>
          <DialogDescription>
            {t(
              "All local listings, requests, contributions and messages will be removed. Language preference is kept.",
            )}
          </DialogDescription>
          <Button
            variant="destructive"
            onClick={() => {
              resetDemoState();
              setReset(false);
              toast.success(t("Saved on this device"));
            }}
          >
            {t("Reset demo data")}
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={help} onOpenChange={setHelp}>
        <DialogContent>
          <DialogTitle>PiHarvest · {t("Help")}</DialogTitle>
          <DialogDescription>{t("Frontend prototype")}</DialogDescription>
          <p className="text-sm">
            {t(
              "This is a local sample workspace. Listings, requests, pooled contributions and messages do not reach real farmers or buyers. Pi payments and live AI are not connected.",
            )}
          </p>
          <p className="text-sm">
            {t("Reset demo data")} · {t("Settings")}
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
