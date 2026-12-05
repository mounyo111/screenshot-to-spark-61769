import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Sparkles, Send, Mic, ShieldCheck, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTitle, inputClass } from "@/components/piharvest/shared";
import { useI18n } from "@/i18n";
import { usePools } from "@/lib/selectors";
import { poolTotals } from "@/lib/pools";
import { isGapPrompt } from "@/lib/assistant";
export function Assistant() {
  const { t } = useI18n();
  const pool = usePools().find((p) => p.id === "p-potatoes-500");
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<
    { prompt: string; promptKey?: string; answerKey: string; kg?: number }[]
  >([]);
  function send(prompt: string, promptKey?: string) {
    if (!prompt.trim()) return;
    const gap = isGapPrompt(promptKey ?? prompt);
    const kg = pool ? poolTotals(pool).remainingKg : 50;
    setMessages((m) => [
      ...m,
      {
        prompt,
        ...(promptKey ? { promptKey } : {}),
        answerKey: gap
          ? "Remaining gap: {kg} kg"
          : "Use the related action below to continue. This is a pre-authored sample interaction, not a live AI response.",
        ...(gap ? { kg } : {}),
      },
    ]);
    setText("");
  }
  return (
    <>
      <PageTitle title="Assistant" />
      <div className="mx-auto max-w-3xl">
        <div className="border-b py-6">
          <Sparkles className="mb-4 size-8 text-primary" />
          <h2 className="text-3xl">{t("A helping hand for your next trade.")}</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("Sample assistant — live AI is not connected.")}
          </p>
        </div>
        <div className="my-6 flex flex-wrap gap-2">
          {[
            "Help me list my potatoes.",
            "Help me create a sourcing request.",
            "How much more produce fills the gap?",
          ].map((p) => (
            <Button
              key={p}
              variant="outline"
              className="h-auto whitespace-normal py-3 text-start"
              onClick={() => send(p, p)}
            >
              {t(p)}
            </Button>
          ))}
        </div>
        <div className="min-h-64 space-y-5">
          {messages.map((m, i) => (
            <div key={i}>
              <p className="mb-3 border-b pb-3 text-sm">
                {m.promptKey ? t(m.promptKey) : m.prompt}
              </p>
              <div className="border-s-2 border-primary ps-4">
                <span className="text-xs font-semibold text-primary">{t("Sample response")}</span>
                <p className="mt-2 text-sm leading-relaxed">
                  {t(m.answerKey, m.kg === undefined ? undefined : { kg: m.kg })}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/listings" search={{ create: true }}>
                      {t("List Produce")}
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/requests" search={{ create: true }}>
                      {t("Create Request")}
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/match">{t("Smart Match")}</Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <form
          className="mt-6 flex gap-2 border-t pt-5"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled
            title={t("Voice input not connected")}
            aria-label={t("Voice input not connected")}
          >
            <Mic />
          </Button>
          <input
            className={inputClass}
            aria-label={t("Write a message…")}
            placeholder={t("Write a message…")}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button type="submit" size="icon" disabled={!text.trim()} aria-label={t("Send")}>
            <Send />
          </Button>
        </form>
      </div>
    </>
  );
}
export function Payments() {
  const { t } = useI18n();
  return (
    <>
      <PageTitle title="Pi Payments" />
      <div className="max-w-3xl">
        <div className="flex items-center gap-5 border-b py-7">
          <span className="font-display text-7xl text-primary">π</span>
          <div>
            <h2 className="text-3xl">{t("Pi Network integration preview")}</h2>
            <p className="mt-2 text-sm text-warning-foreground">{t("Not connected")}</p>
          </div>
        </div>
        <p className="my-7 text-lg">
          {t("Pi integration not connected in this frontend prototype.")}
        </p>
        <div className="grid gap-6 border-y py-7 sm:grid-cols-2">
          <div>
            <ShieldCheck className="mb-3 size-6 text-primary" />
            <h3 className="text-xl">{t("Pi authentication")}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("Future integration. No Pi account is linked.")}
            </p>
          </div>
          <div>
            <Wallet className="mb-3 size-6 text-primary" />
            <h3 className="text-xl">{t("Pi payment initiation")}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("No payment or blockchain transaction has occurred.")}
            </p>
          </div>
        </div>
        <div className="my-6 flex flex-wrap gap-3">
          <Button disabled>{t("Connect Pi account")}</Button>
          <Button variant="outline" disabled>
            {t("Pay with Pi")}
          </Button>
        </div>
        <h2 className="text-2xl">{t("Payment history")}</h2>
        <p className="my-6 text-sm text-muted-foreground">
          {t("No transactions. Pi payments are not connected.")}
        </p>
      </div>
    </>
  );
}
