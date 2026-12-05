import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Sprout,
  LayoutDashboard,
  Store,
  Sparkles,
  ClipboardList,
  Package,
  Handshake,
  Users,
  MessageCircle,
  ShieldCheck,
  Leaf,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/sonner";
import { languages, useI18n, setLanguage, hydrateLanguage } from "@/i18n";
import { hydrateDemoState, useDemoState } from "@/lib/demoState";
import { setRole, markNotificationsRead } from "@/lib/actions";
import {
  usePersona,
  notificationsForRole,
  conversationsForRole,
  unreadCount,
} from "@/lib/selectors";
import { cn } from "@/lib/utils";
import type { LanguageCode, Role } from "@/types";

const nav = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/marketplace", label: "Marketplace", icon: Store },
  { to: "/match", label: "Smart Match", icon: Sparkles },
  { to: "/requests", label: "Buyer Requests", icon: ClipboardList },
  { to: "/listings", label: "My Listings", icon: Package },
  { to: "/trades", label: "My Trades", icon: Handshake },
  { to: "/pools", label: "Supply Pools", icon: Users },
  { to: "/messages", label: "Messages", icon: MessageCircle },
  { to: "/trust", label: "Trust & Reputation", icon: ShieldCheck },
  { to: "/impact", label: "Impact", icon: Leaf },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;
export function AppShell({ children }: { children: ReactNode }) {
  const { t, language } = useI18n();
  const state = useDemoState();
  const me = usePersona();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [menu, setMenu] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [query, setQuery] = useState("");
  const notices = notificationsForRole(state, state.role);
  const unread = conversationsForRole(state, state.role).reduce(
    (sum, c) => sum + unreadCount(state, c, state.role),
    0,
  );
  useEffect(() => {
    hydrateDemoState();
    hydrateLanguage();
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);
  useEffect(() => {
    document.documentElement.classList.toggle("large-text", state.preferences.largeText);
    document.documentElement.classList.toggle("reduce-motion", state.preferences.reduceMotion);
    document.documentElement.classList.toggle("high-contrast", state.preferences.highContrast);
  }, [state.preferences]);
  useEffect(() => {
    setMenu(false);
  }, [pathname]);
  return (
    <div className="min-h-screen bg-background">
      <aside
        className={cn(
          "app-sidebar fixed inset-y-0 start-0 z-40 flex w-60 flex-col border-e bg-card px-5 py-7 transition-transform lg:translate-x-0",
          menu ? "translate-x-0" : "-translate-x-full rtl:translate-x-full",
        )}
      >
        <Link to="/" className="mb-8 flex items-center gap-2.5 text-2xl font-semibold text-forest">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sprout className="size-6" />
          </span>
          PiHarvest
          <span className="size-1.5 rounded-full bg-leaf" />
        </Link>
        <div className="mb-5">
          <label className="mb-2 block text-[10px] font-semibold uppercase text-muted-foreground">
            {t("Local demo")}
          </label>
          <div className="flex rounded-md border bg-background p-1">
            {(["farmer", "buyer"] as Role[]).map((role) => (
              <Button
                key={role}
                size="sm"
                variant={state.role === role ? "default" : "ghost"}
                className="flex-1"
                onClick={() => {
                  setRole(role);
                  setMenu(false);
                }}
              >
                {t(role === "farmer" ? "Farmer" : "Buyer")}
              </Button>
            ))}
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          <div className="mb-3 text-[10px] font-semibold uppercase text-muted-foreground">
            {t("Your next opportunity is growing.")}
          </div>
          {nav.map(({ to, label, icon: Icon }) => (
            <Button
              key={to}
              asChild
              variant="ghost"
              className={cn(
                "h-10 w-full justify-start gap-3 px-3 text-sm",
                pathname === to || (to !== "/" && pathname.startsWith(to + "/"))
                  ? "bg-secondary font-semibold text-primary"
                  : "text-muted-foreground",
              )}
            >
              <Link to={to}>
                <Icon className="size-[18px]" />
                {t(label)}
                {to === "/messages" && unread > 0 && (
                  <span className="ms-auto rounded bg-primary px-1.5 text-xs text-primary-foreground">
                    {unread}
                  </span>
                )}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="mt-6 border-t pt-5">
          <Button asChild variant="outline" className="w-full justify-between">
            <Link to="/assistant">
              <span className="flex items-center gap-2">
                <Sparkles />
                {t("Assistant")}
              </span>
              <ArrowUpRight />
            </Link>
          </Button>
          <Link
            to="/payments"
            className="mt-3 flex items-center gap-2 px-3 text-xs text-muted-foreground"
          >
            <span className="font-display text-lg">π</span>
            {t("Pi Payments")}
            <span className="ms-auto text-warning-foreground">{t("Not connected")}</span>
          </Link>
        </div>
      </aside>
      {menu && (
        <Button
          variant="ghost"
          className="fixed inset-0 z-30 h-full w-full rounded-none bg-forest/40 lg:hidden"
          aria-label={t("Close")}
          onClick={() => setMenu(false)}
        />
      )}
      <div className="lg:ms-60">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between gap-3 border-b bg-card/95 px-5 backdrop-blur md:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={t("Menu")}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </Button>
            <form
              className="hidden min-w-0 items-center gap-2 sm:flex"
              onSubmit={(e) => {
                e.preventDefault();
                void navigate({ to: "/marketplace", search: { q: query } });
              }}
            >
              <Search className="size-4 text-muted-foreground" />
              <input
                aria-label={t("Search")}
                placeholder={t("Search produce, farmers, locations…")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-48 bg-transparent text-sm outline-none md:w-72"
              />
            </form>
            <span className="font-semibold text-primary sm:hidden">PiHarvest</span>
          </div>
          <div className="flex shrink-0 items-center gap-2 md:gap-5">
            <div className="hidden rounded border border-border px-2 py-1 text-[10px] font-semibold uppercase text-muted-foreground md:block">
              {t("Sample data")}
            </div>
            <label className="flex items-center gap-1.5 text-sm">
              <Globe className="size-4 text-muted-foreground" />
              <select
                className="w-[80px] bg-transparent text-xs outline-none sm:w-24"
                aria-label={t("Preferred language")}
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              >
                {Object.entries(languages).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("Notifications")}
              title={t("Notifications")}
              onClick={() => setNotifications(true)}
              className="relative"
            >
              <Bell />
              {notices.some((n) => !n.read) && (
                <span className="absolute end-2 top-1.5 size-1.5 rounded-full bg-warning" />
              )}
            </Button>
            <Link to="/settings" className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-full border border-primary/15 bg-secondary text-xs font-semibold text-primary">
                {me.initials}
              </span>
              <span className="hidden text-xs md:block">
                <span className="block font-semibold">{me.name.split(" ")[0]}</span>
                <span className="text-muted-foreground">
                  {t(state.role === "farmer" ? "Farmer" : "Buyer")}
                </span>
              </span>
              <ChevronDown className="hidden size-3 md:block" />
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] px-5 py-7 md:px-9 md:py-9">{children}</main>
        <footer className="mx-5 flex flex-wrap justify-between gap-2 border-t py-5 text-xs text-muted-foreground md:mx-9">
          <span>PiHarvest · {t("Local demo")}</span>
          <span>
            {t("Saved on this device")} ·{" "}
            <Link to="/settings" className="text-primary">
              {t("Settings")}
            </Link>
          </span>
        </footer>
      </div>
      <Dialog open={notifications} onOpenChange={setNotifications}>
        <DialogContent>
          <DialogTitle>{t("Notifications")}</DialogTitle>
          <DialogDescription>{t("Sample data")}</DialogDescription>
          <Button variant="outline" onClick={() => markNotificationsRead(notices.map((n) => n.id))}>
            {t("Mark all read")}
          </Button>
          {notices.map((n) => (
            <div
              key={n.id}
              className={cn(
                "border-b py-4 text-sm",
                n.read ? "text-muted-foreground" : "text-foreground",
              )}
            >
              <p>
                {t(
                  n.id === "n1"
                    ? "Join pool"
                    : n.id === "n2"
                      ? "proposed"
                      : n.id === "n3"
                        ? "Buyer demand near you"
                        : n.id === "n4"
                          ? "Smart Match"
                          : n.id === "n5"
                            ? "delivered"
                            : "awaiting_agreement",
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(n.date).toLocaleDateString(language)}
              </p>
            </div>
          ))}
        </DialogContent>
      </Dialog>
      <Toaster richColors position="bottom-right" />
    </div>
  );
}
