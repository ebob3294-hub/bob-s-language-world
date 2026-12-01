import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/lib/vocab";

interface BobHeaderProps {
  lang?: Lang;
  onLangChange?: (lang: Lang) => void;
}

export function BobHeader({ lang, onLangChange }: BobHeaderProps) {
  const [isBob, setIsBob] = useState(true);
  const activeLang = lang ?? "ar";
  const labels = activeLang === "fr"
    ? { about: "À propos", home: "Accueil", language: "Langue" }
    : activeLang === "ar"
      ? { about: "عن التطبيق", home: "الرئيسية", language: "اختيار اللغة" }
      : { about: "About", home: "Home", language: "Language" };

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 rounded-3xl border border-card bg-card/85 px-4 py-3 shadow-lg backdrop-blur-xl sm:px-6" dir="ltr">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setIsBob((value) => !value)}
            className="h-11 w-11 shrink-0 rounded-2xl border border-border bg-card shadow-sm"
            aria-label={isBob ? "Switch to Chama logo" : "Switch to Bob logo"}
            title={isBob ? "Switch to Chama" : "Switch to Bob"}
          >
            <span
              className={`relative grid h-9 w-9 place-items-center rounded-xl text-lg font-bold text-primary-foreground shadow-sm transition-transform duration-500 ${isBob ? "bg-bob-blue" : "bg-bob-orange"}`}
              style={{ transform: isBob ? "rotateY(180deg)" : "rotateY(0deg)", transformStyle: "preserve-3d" }}
            >
              <span className="absolute inset-0 grid place-items-center" style={{ backfaceVisibility: "hidden" }}>C</span>
              <span className="absolute inset-0 grid place-items-center" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>B</span>
            </span>
          </Button>
          <div className="min-w-0">
            <span className="block truncate font-display text-lg font-bold leading-none text-bob-blue sm:text-xl">
              {isBob ? "Learn with Bob" : "Learn with Chama"}
            </span>
            <span className="mt-1 block text-[10px] font-bold text-muted-foreground sm:text-xs">EN · FR · العربية</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {onLangChange && (
            <div className="flex items-center gap-1 rounded-2xl border border-border bg-muted/80 p-1" role="group" aria-label={labels.language}>
              {(["en", "fr", "ar"] as const).map((option) => (
                <Button
                  key={option}
                  type="button"
                  size="sm"
                  variant={lang === option ? "default" : "ghost"}
                  onClick={() => onLangChange(option)}
                  aria-pressed={lang === option}
                  className={`h-8 min-w-9 rounded-xl px-2 text-xs font-extrabold ${lang === option ? "bg-card text-primary shadow-sm hover:bg-card" : "text-muted-foreground"}`}
                >
                  {option === "ar" ? "عربي" : option.toUpperCase()}
                </Button>
              ))}
            </div>
          )}
          <Link
            to="/about"
            className="inline-flex min-h-10 items-center rounded-2xl bg-bob-blue/10 px-3 py-2 text-sm font-bold text-foreground transition-colors hover:bg-bob-blue/20"
          >
            {labels.about}
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-10 items-center rounded-2xl bg-parent-purple/10 px-3 py-2 text-sm font-bold text-foreground transition-colors hover:bg-parent-purple/20"
          >
            {labels.home}
          </Link>
        </div>
      </nav>
    </header>
  );
}
