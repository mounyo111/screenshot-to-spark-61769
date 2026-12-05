import { useEffect, useRef, useState } from "react";
import { Paperclip, Send, Languages, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTitle, Empty, inputClass } from "@/components/piharvest/shared";
import { useDemoState } from "@/lib/demoState";
import {
  conversationsForRole,
  useUsers,
  usePersona,
  selectConversations,
  unreadCount,
} from "@/lib/selectors";
import { sendMessage, startConversation, markConversationRead } from "@/lib/actions";
import { useI18n, languages } from "@/i18n";
import { cn } from "@/lib/utils";
export function Messages({ seller, context }: { seller?: string; context?: string }) {
  const { t, language, localized, date } = useI18n();
  const state = useDemoState();
  const me = usePersona();
  const users = useUsers();
  const conversations = conversationsForRole(state, state.role);
  const [active, setActive] = useState<string>();
  const [translated, setTranslated] = useState(state.preferences.autoTranslate);
  const [text, setText] = useState("");
  const [attachment, setAttachment] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (seller && seller !== me.id) {
      const existing = selectConversations(state).find(
        (c) =>
          c.participantIds.includes(seller) &&
          c.participantIds.includes(me.id) &&
          (!context || c.context?.id === context),
      );
      setActive(
        existing?.id ??
          startConversation(
            [me.id, seller],
            context ? { type: "listing", id: context } : undefined,
          ),
      );
    }
  }, [seller, context, me.id, state]);
  const current = conversations.find((c) => c.id === (active ?? conversations[0]?.id));
  useEffect(() => {
    if (current) markConversationRead(current.id);
  }, [current]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [current?.messages.length]);
  return (
    <>
      <PageTitle title="Messages" />
      <p className="mb-5 text-xs text-muted-foreground">
        {t("Pre-authored sample translations. New messages stay in their original language.")}
      </p>
      <div className="grid min-h-[620px] border-y md:grid-cols-[250px_1fr]">
        <aside className={cn("border-e py-4 md:block", active ? "hidden" : "block")}>
          <h2 className="mb-4 text-xl">{t("Messages")}</h2>
          {conversations.map((c) => {
            const others = c.participantIds.filter((id) => id !== me.id);
            const last = c.messages.at(-1);
            return (
              <Button
                key={c.id}
                variant="ghost"
                className={cn(
                  "mb-1 h-auto w-full justify-start whitespace-normal rounded-none p-4 text-start",
                  current?.id === c.id ? "bg-secondary" : "",
                )}
                onClick={() => setActive(c.id)}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-xs text-primary">
                  {others.length > 1 ? "RV" : users[others[0] ?? ""]?.initials}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">
                    {others.length > 1 ? `${t("potatoes")} · Nakuru` : users[others[0] ?? ""]?.name}
                  </span>
                  <span className="mt-1 block max-w-36 truncate text-xs font-normal text-muted-foreground">
                    {last ? localized(last.text) : t("Write a message…")}
                  </span>
                </span>
                {unreadCount(state, c, state.role) > 0 && (
                  <span className="ms-auto text-xs text-primary">
                    {unreadCount(state, c, state.role)}
                  </span>
                )}
              </Button>
            );
          })}
        </aside>
        <section className={cn("min-w-0 md:block", !active ? "hidden" : "block")}>
          {current ? (
            <>
              <header className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="md:hidden"
                    aria-label={t("Back")}
                    onClick={() => setActive(undefined)}
                  >
                    <ArrowLeft />
                  </Button>
                  <span className="text-sm font-semibold">
                    {current.participantIds.length > 2
                      ? `${t("potatoes")} · Nakuru`
                      : users[current.participantIds.find((id) => id !== me.id) ?? ""]?.name}
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={() => setTranslated(!translated)}>
                  <Languages />
                  {t(translated ? "Original" : "Translation")}
                </Button>
              </header>
              <div className="h-[450px] space-y-5 overflow-y-auto p-4 md:p-6">
                {current.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn("flex", msg.senderId === me.id ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] rounded-lg p-3 text-sm",
                        msg.senderId === me.id
                          ? "bg-primary text-primary-foreground"
                          : "border bg-card",
                      )}
                    >
                      <div className="mb-2 flex flex-wrap justify-between gap-3 text-[10px] opacity-70">
                        <span>{users[msg.senderId]?.name}</span>
                        <span>{languages[msg.text.original]}</span>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed">
                        {localized(msg.text, translated)}
                      </p>
                      {translated && msg.text.text[language] && msg.text.original !== language && (
                        <span className="mt-2 block text-[10px] opacity-70">
                          {t("Sample translation")}
                        </span>
                      )}
                      {msg.attachmentName && (
                        <p className="mt-2 text-xs">
                          <Paperclip className="inline size-3" /> {msg.attachmentName} ·{" "}
                          {t("Local demo")}
                        </p>
                      )}
                      <p className="mt-2 text-[10px] opacity-60">{date(msg.sentAt)}</p>
                    </div>
                  </div>
                ))}
                <div ref={end} />
              </div>
              <form
                className="border-t p-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!text.trim() && !attachment) return;
                  sendMessage(current.id, me.id, text.trim(), language, attachment || undefined);
                  setText("");
                  setAttachment("");
                }}
              >
                {attachment && (
                  <div className="mb-2 text-xs">
                    {attachment}
                    <Button variant="ghost" size="sm" onClick={() => setAttachment("")}>
                      ×
                    </Button>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="file"
                    hidden
                    ref={file}
                    onChange={(e) => setAttachment(e.target.files?.[0]?.name ?? "")}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t("Attach file")}
                    title={t("Attach file")}
                    onClick={() => file.current?.click()}
                  >
                    <Paperclip />
                  </Button>
                  <input
                    className={inputClass}
                    aria-label={t("Write a message…")}
                    placeholder={t("Write a message…")}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!text.trim() && !attachment}
                    aria-label={t("Send")}
                    title={t("Send")}
                  >
                    <Send />
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <Empty title="No demo conversations yet">
              {t("Start a conversation from a produce listing.")}
            </Empty>
          )}
        </section>
      </div>
    </>
  );
}
