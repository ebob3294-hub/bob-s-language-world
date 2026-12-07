import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, BookOpen, Search, Sparkles, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES, type Lang } from "@/lib/vocab";
import { AGE_GROUPS } from "@/lib/ageGroups";
import { STORIES, speakStory } from "@/lib/stories";
import { BobHeader } from "@/components/BobHeader";
import chamaMascot from "@/assets/chama-mascot.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Learn with Chama | Trilingual Learning for Kids" },
      {
        name: "description",
        content:
          "Explore age-based lessons, illustrated vocabulary, stories and mini-games in English, French and Arabic with Chama.",
      },
      { property: "og:title", content: "Learn with Chama | Trilingual Learning for Kids" },
      {
        property: "og:description",
        content:
          "A playful learning place for children to explore English, French and Arabic through words, stories and games.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

type CategoryFilter = "all" | "everyday" | "nature" | "letters";

const COLOR_MAP: Record<string, { bg: string; border: string }> = {
  blue: { bg: "bg-bob-blue/20", border: "group-hover:border-bob-blue" },
  green: { bg: "bg-bob-green/25", border: "group-hover:border-bob-green" },
  orange: { bg: "bg-bob-orange/20", border: "group-hover:border-bob-orange" },
  yellow: { bg: "bg-bob-yellow/50", border: "group-hover:border-bob-orange" },
  pink: { bg: "bg-bob-pink/25", border: "group-hover:border-bob-pink" },
  purple: { bg: "bg-parent-purple/15", border: "group-hover:border-parent-purple" },
};

const AGE_COLOR: Record<string, string> = {
  yellow: "bg-bob-yellow/45 hover:border-bob-orange",
  green: "bg-bob-green/20 hover:border-bob-green",
  purple: "bg-parent-purple/10 hover:border-parent-purple",
};

const FILTER_GROUPS: Record<Exclude<CategoryFilter, "all">, string[]> = {
  everyday: [
    "animals", "clothes", "kitchen", "food", "fruits", "vegetables", "colors", "numbers",
    "body", "family", "house", "school", "vehicles", "feelings",
  ],
  nature: ["animals", "fruits", "vegetables", "weather", "nature"],
  letters: ["letters_en", "letters_fr", "letters_ar"],
};

const COPY: Record<Lang, {
  badge: string;
  headline: string;
  subtitle: string;
  greeting: string;
  start: string;
  quickQuiz: string;
  tracks: string;
  tracksHint: string;
  ages: string;
  lessons: string;
  worlds: string;
  categories: string;
  search: string;
  searchLabel: string;
  filters: Record<CategoryFilter, string>;
  words: string;
  noCategories: string;
  stories: string;
  storiesHint: string;
  allStories: string;
  listenHint: string;
  games: string;
  gameNames: Record<string, string>;
  gameHints: Record<string, string>;
  footer: string;
}> = {
  en: {
    badge: "A playful trilingual adventure · Ages 3–15",
    headline: "Explore worlds and words with",
    subtitle: "Learn English, French and Arabic through bright vocabulary worlds, age-based lessons, stories and playful mini-games.",
    greeting: "Hello, little star! Ready to discover something new?",
    start: "Start learning",
    quickQuiz: "Play a quick quiz",
    tracks: "Learn by age",
    tracksHint: "Choose a path made for your child",
    ages: "Ages",
    lessons: "lessons",
    worlds: "worlds",
    categories: "Explore the worlds",
    search: "Search words and worlds…",
    searchLabel: "Search categories",
    filters: { all: "All worlds", everyday: "Everyday", nature: "Nature", letters: "Letters" },
    words: "words",
    noCategories: "No worlds match your search.",
    stories: "A story in three languages",
    storiesHint: "Tap a line to hear it read aloud, then open the library for more tales.",
    allStories: "Open story library",
    listenHint: "Listen",
    games: "Play and practice",
    gameNames: {
      flashcards: "Flashcards", quiz: "Quick quiz", matching: "Memory match",
      spelling: "Spelling", dialogues: "Dialogues", grammar: "Grammar",
    },
    gameHints: {
      flashcards: "Meet new words one card at a time.",
      quiz: "Choose the picture that matches the word.",
      matching: "Find the matching pairs and remember them.",
      spelling: "Listen carefully and spell the word.",
      dialogues: "Practice friendly everyday conversations.",
      grammar: "Discover simple rules with examples.",
    },
    footer: "A bright little world for curious learners — Learn with Chama",
  },
  fr: {
    badge: "Une aventure en trois langues · De 3 à 15 ans",
    headline: "Explore les mondes et les mots avec",
    subtitle: "Apprends l’anglais, le français et l’arabe avec des mots illustrés, des leçons par âge, des histoires et des jeux.",
    greeting: "Bonjour, petite étoile ! Prêt à découvrir quelque chose ?",
    start: "Commencer",
    quickQuiz: "Petit quiz",
    tracks: "Apprendre par âge",
    tracksHint: "Choisis un parcours adapté à ton enfant",
    ages: "Âges",
    lessons: "leçons",
    worlds: "mondes",
    categories: "Explorer les mondes",
    search: "Chercher un mot ou un monde…",
    searchLabel: "Rechercher une catégorie",
    filters: { all: "Tous", everyday: "Quotidien", nature: "Nature", letters: "Lettres" },
    words: "mots",
    noCategories: "Aucun monde ne correspond à la recherche.",
    stories: "Une histoire en trois langues",
    storiesHint: "Touche une phrase pour l’écouter, puis ouvre la bibliothèque pour découvrir d’autres histoires.",
    allStories: "Ouvrir les histoires",
    listenHint: "Écouter",
    games: "Jouer et s’entraîner",
    gameNames: {
      flashcards: "Cartes mémoire", quiz: "Petit quiz", matching: "Jeu de mémoire",
      spelling: "Orthographe", dialogues: "Dialogues", grammar: "Grammaire",
    },
    gameHints: {
      flashcards: "Découvre de nouveaux mots, une carte à la fois.",
      quiz: "Choisis l’image qui correspond au mot.",
      matching: "Retrouve les paires et mémorise-les.",
      spelling: "Écoute attentivement et écris le mot.",
      dialogues: "Entraîne-toi avec des conversations du quotidien.",
      grammar: "Découvre des règles simples avec des exemples.",
    },
    footer: "Un monde lumineux pour les enfants curieux — Learn with Chama",
  },
  ar: {
    badge: "مغامرة ممتعة بثلاث لغات · من 3 إلى 15 سنة",
    headline: "اكتشف العوالم والكلمات مع",
    subtitle: "تعلّم الإنجليزية والفرنسية والعربية عبر كلمات مصوّرة ودروس مناسبة للعمر وقصص وألعاب ممتعة.",
    greeting: "مرحباً يا نجمي الصغير! هل أنت مستعد لاكتشاف شيء جديد؟",
    start: "ابدأ التعلّم",
    quickQuiz: "اختبار سريع",
    tracks: "تعلّم حسب العمر",
    tracksHint: "اختر مساراً مناسباً لطفلك",
    ages: "الأعمار",
    lessons: "درساً",
    worlds: "عوالم",
    categories: "اكتشف العوالم",
    search: "ابحث عن كلمة أو عالم…",
    searchLabel: "ابحث في الفئات",
    filters: { all: "كل العوالم", everyday: "الحياة اليومية", nature: "الطبيعة", letters: "الحروف" },
    words: "كلمة",
    noCategories: "لا توجد عوالم تطابق بحثك.",
    stories: "قصة بثلاث لغات",
    storiesHint: "اضغط على أي سطر لسماعه، ثم افتح مكتبة القصص لاكتشاف المزيد.",
    allStories: "افتح مكتبة القصص",
    listenHint: "استمع",
    games: "العب وتعلّم",
    gameNames: {
      flashcards: "البطاقات التعليمية", quiz: "اختبار سريع", matching: "لعبة الذاكرة",
      spelling: "التهجئة", dialogues: "المحادثات", grammar: "القواعد",
    },
    gameHints: {
      flashcards: "تعرّف على كلمات جديدة بطاقةً بعد بطاقة.",
      quiz: "اختر الصورة المطابقة للكلمة.",
      matching: "اعثر على الأزواج المتطابقة وتذكّرها.",
      spelling: "استمع جيداً ثم اكتب الكلمة.",
      dialogues: "تدرّب على محادثات الحياة اليومية.",
      grammar: "اكتشف قواعد بسيطة مع أمثلة.",
    },
    footer: "عالم صغير ومشرق للمتعلمين الفضوليين — Learn with Chama",
  },
};

const normalizeSearch = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();

function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const t = COPY[lang];
  const isRtl = lang === "ar";
  const featuredStory = STORIES.find((story) => story.id === "lion-mouse");

  const visibleCategories = useMemo(() => {
    const query = normalizeSearch(search.trim());
    return CATEGORIES.filter((category) => {
      const names = [category.name.en, category.name.fr, category.name.ar ?? ""];
      const matchesSearch = !query || names.some((name) => normalizeSearch(name).includes(query));
      const matchesFilter = filter === "all" || FILTER_GROUPS[filter].includes(category.id);
      return matchesSearch && matchesFilter;
    });
  }, [filter, search]);

  const filters: CategoryFilter[] = ["all", "everyday", "nature", "letters"];
  const games = [
    { key: "flashcards", to: "/play/flashcards", emoji: "🃏", color: "bg-bob-blue/20" },
    { key: "quiz", to: "/play/quiz", emoji: "⭐", color: "bg-bob-yellow/50" },
    { key: "matching", to: "/play/matching", emoji: "🧩", color: "bg-bob-green/25" },
    { key: "spelling", to: "/play/spelling", emoji: "🔤", color: "bg-parent-purple/15" },
    { key: "dialogues", to: "/play/dialogues", emoji: "💬", color: "bg-bob-pink/25" },
    { key: "grammar", to: "/play/grammar", emoji: "📘", color: "bg-bob-orange/20" },
  ] as const;

  return (
    <div lang={lang} dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-background">
      <BobHeader lang={lang} onLangChange={setLang} />

      <main className="mx-auto max-w-7xl space-y-14 px-4 pb-20 pt-6 sm:space-y-20 sm:px-6">
        <section className="relative grid items-center gap-8 overflow-hidden rounded-[2rem] border border-card bg-gradient-to-br from-bob-blue/20 via-card to-bob-orange/15 p-6 shadow-xl sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="space-y-5 text-center lg:col-span-7 lg:text-start">
            <div className="inline-flex items-center gap-2 rounded-full border border-bob-blue/30 bg-card/85 px-4 py-2 text-sm font-bold text-foreground shadow-sm">
              <Sparkles className="text-bob-orange" aria-hidden="true" />
              <span>{t.badge}</span>
            </div>
            <h1 className="font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl lg:text-6xl">
              {t.headline} <span className="text-bob-orange">Chama!</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg leading-relaxed text-muted-foreground lg:mx-0">
              {t.subtitle}
            </p>
            <p className="inline-block rounded-2xl border border-bob-yellow/60 bg-bob-yellow/35 px-4 py-2 font-semibold text-foreground">
              {t.greeting}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1 lg:justify-start">
              <Button
                type="button"
                size="lg"
                onClick={() => {
                  const ageSection = document.getElementById("age-section");
                  ageSection?.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true });
                  ageSection?.scrollIntoView({
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
                    block: "start",
                  });
                }}
                className="rounded-2xl bg-bob-orange px-6 font-bold text-foreground shadow-md hover:bg-bob-orange/90"
              >
                {t.start}
                <ArrowDown aria-hidden="true" />
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-2xl border-card bg-card/80 px-6 font-bold">
                <Link to="/play/quiz">
                  <Sparkles aria-hidden="true" />
                  {t.quickQuiz}
                </Link>
              </Button>
            </div>
            <div className="grid max-w-md grid-cols-3 gap-3 pt-3 text-center lg:text-start">
              <div className="rounded-2xl border border-card bg-card/75 p-3 shadow-sm">
                <p className="text-2xl font-bold text-bob-blue">{AGE_GROUPS.length}</p>
                <p className="text-xs font-semibold text-muted-foreground">{t.tracks}</p>
              </div>
              <div className="rounded-2xl border border-card bg-card/75 p-3 shadow-sm">
                <p className="text-2xl font-bold text-bob-green">{CATEGORIES.length}</p>
                <p className="text-xs font-semibold text-muted-foreground">{t.worlds}</p>
              </div>
              <div className="rounded-2xl border border-card bg-card/75 p-3 shadow-sm">
                <p className="text-2xl font-bold text-parent-purple">3</p>
                <p className="text-xs font-semibold text-muted-foreground">EN · FR · AR</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm lg:col-span-5">
            <div className="relative mx-auto aspect-square max-w-[22rem] rounded-[2rem] border-4 border-card bg-bob-yellow/40 p-5 shadow-lg animate-chama-float">
              <img
                src={chamaMascot}
                alt="Chama, the friendly learning mascot"
                width={512}
                height={512}
                fetchPriority="high"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="absolute -end-2 top-5 max-w-[13rem] rounded-2xl border border-border bg-card px-4 py-3 text-sm font-bold shadow-lg sm:-end-8">
              <span className="me-2" aria-hidden="true">👋</span>
              {lang === "ar" ? "أنا شامة، هيا نتعلّم!" : lang === "fr" ? "Je suis Chama, apprenons !" : "I'm Chama, let's learn!"}
            </div>
            <span className="absolute -bottom-3 start-4 grid h-14 w-14 place-items-center rounded-2xl border-4 border-card bg-bob-pink/45 text-3xl shadow-md" aria-hidden="true">✨</span>
          </div>
        </section>

        <section id="age-section" className="scroll-mt-28 space-y-6">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-parent-purple/15 text-2xl" aria-hidden="true">🎯</div>
            <div>
              <h2 className="text-3xl font-bold">{t.tracks}</h2>
              <p className="text-sm text-muted-foreground">{t.tracksHint}</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3 tv-age-grid">
            {AGE_GROUPS.map((group) => (
              <Link
                key={group.id}
                to="/ages/$ageId"
                params={{ ageId: group.id }}
                className={`group rounded-3xl border-2 border-transparent p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${AGE_COLOR[group.color]}`}
              >
                <div className="mb-4 flex items-center gap-4">
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-card bg-card text-4xl shadow-sm">
                    {group.emoji}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase text-muted-foreground">{t.ages} {group.range}</p>
                    <h3 className="text-xl font-bold">{group.name[lang]}</h3>
                  </div>
                </div>
                <p className="min-h-12 text-sm leading-relaxed text-foreground/80">{group.tagline[lang]}</p>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-foreground/10 pt-3 text-sm">
                  <span className="font-semibold text-muted-foreground">
                    {group.lessons.length} {t.lessons} · {group.categoryIds.length} {t.worlds}
                  </span>
                  <ArrowRight className="shrink-0 transition-transform group-hover:translate-x-1 rtl:rotate-180" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section id="categories-section" className="scroll-mt-28 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl font-bold">{t.categories}</h2>
              <p className="text-sm text-muted-foreground">{CATEGORIES.length} {t.worlds}</p>
            </div>
            <span className="rounded-full border border-border bg-card/75 px-3 py-1 text-sm font-semibold text-muted-foreground">
              {visibleCategories.length} / {CATEGORIES.length}
            </span>
          </div>

          <div className="rounded-3xl border border-border/80 bg-card/75 p-4 shadow-md sm:p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="relative w-full max-w-lg">
                <Search className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t.search}
                  aria-label={t.searchLabel}
                  className="h-12 rounded-2xl border-border bg-background ps-12"
                />
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t.categories}>
                {filters.map((item) => (
                  <Button
                    key={item}
                    type="button"
                    size="sm"
                    variant={filter === item ? "default" : "outline"}
                    aria-pressed={filter === item}
                    onClick={() => setFilter(item)}
                    className={`rounded-full px-4 font-bold ${filter === item ? "bg-primary text-primary-foreground" : "bg-card"}`}
                  >
                    {t.filters[item]}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {visibleCategories.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5 tv-category-grid">
              {visibleCategories.map((category) => {
                const color = COLOR_MAP[category.color];
                return (
                  <Link
                    key={category.id}
                    to="/category/$categoryId"
                    params={{ categoryId: category.id }}
                    className="group min-w-0"
                  >
                    <div className={`flex aspect-square flex-col items-center justify-center gap-3 rounded-3xl border-2 border-transparent p-3 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${color.bg} ${color.border}`}>
                      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-card bg-card/85 text-4xl shadow-sm sm:h-20 sm:w-20 sm:text-5xl">
                        {category.emoji}
                      </div>
                      <span className="w-full truncate text-base font-bold sm:text-lg">
                        {category.name[lang] ?? category.name.en}
                      </span>
                      <span className="-mt-2 text-xs text-muted-foreground">
                        {category.items.length} {t.words}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center font-semibold text-muted-foreground">
              {t.noCategories}
            </p>
          )}
        </section>

        <section id="story-section" className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-bob-pink/25 text-2xl" aria-hidden="true">📖</div>
            <div>
              <h2 className="text-3xl font-bold">{t.stories}</h2>
              <p className="text-sm text-muted-foreground">{t.storiesHint}</p>
            </div>
          </div>
          <div className="grid gap-6 rounded-[2rem] border border-card bg-gradient-to-br from-bob-blue/15 via-card to-bob-pink/15 p-5 shadow-lg md:grid-cols-5 md:p-8">
            <div className="flex flex-col justify-center gap-4 md:col-span-2">
              <div className="grid h-20 w-20 place-items-center rounded-3xl bg-bob-yellow/50 text-5xl shadow-sm" aria-hidden="true">
                {featuredStory?.emoji ?? "📚"}
              </div>
              <div>
                <p className="mb-1 text-xs font-bold uppercase text-muted-foreground">EN · FR · AR</p>
                <h3 className="text-2xl font-bold">{featuredStory?.title[lang] ?? t.stories}</h3>
              </div>
              <Button asChild variant="outline" className="w-fit rounded-2xl border-card bg-card font-bold">
                <Link to="/stories">
                  <BookOpen aria-hidden="true" />
                  {t.allStories}
                </Link>
              </Button>
            </div>
            <div className="space-y-3 md:col-span-3">
              {(["en", "fr", "ar"] as const).map((storyLang) => {
                const line = featuredStory?.paragraphs[storyLang][0];
                if (!featuredStory || !line) return null;
                const languageLabel = storyLang === "en" ? "ENGLISH" : storyLang === "fr" ? "FRANÇAIS" : "العربية";
                return (
                  <Button
                    key={storyLang}
                    type="button"
                    variant="outline"
                    onClick={() => speakStory(line, storyLang)}
                    dir={storyLang === "ar" ? "rtl" : "ltr"}
                    className="h-auto min-h-20 w-full justify-between gap-4 rounded-2xl border-card bg-card/85 p-4 text-start whitespace-normal shadow-sm hover:border-bob-blue hover:bg-card"
                    aria-label={`${t.listenHint}: ${languageLabel}`}
                  >
                    <span className="min-w-0">
                      <span className="mb-1 block text-[11px] font-bold text-muted-foreground">{languageLabel}</span>
                      <span className="block text-sm leading-relaxed text-foreground sm:text-base">{line}</span>
                    </span>
                    <Volume2 className="shrink-0 text-bob-blue" aria-hidden="true" />
                  </Button>
                );
              })}
            </div>
          </div>
        </section>

        <section id="games-section" className="scroll-mt-28 space-y-6">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-bob-yellow/55 text-2xl" aria-hidden="true">🎮</div>
            <div>
              <h2 className="text-3xl font-bold">{t.games}</h2>
              <p className="text-sm text-muted-foreground">{lang === "ar" ? "أنشطة قصيرة للتعلّم بالممارسة" : lang === "fr" ? "De petites activités pour apprendre en jouant" : "Little activities that make practice feel like play"}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 tv-game-grid">
            {games.map((game) => (
              <Link
                key={game.key}
                to={game.to}
                className={`group rounded-3xl border border-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${game.color}`}
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="text-xl font-bold">{t.gameNames[game.key]}</h3>
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-card bg-card/80 text-3xl" aria-hidden="true">
                    {game.emoji}
                  </span>
                </div>
                <p className="min-h-12 text-sm leading-relaxed text-foreground/80">{t.gameHints[game.key]}</p>
                <div className="mt-4 flex items-center justify-between border-t border-foreground/10 pt-3 text-sm font-bold">
                  <span>{t.start}</span>
                  <ArrowRight className="transition-transform group-hover:translate-x-1 rtl:rotate-180" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card/60 px-4 py-8 text-center">
        <p className="font-semibold text-muted-foreground">{t.footer} © 2026</p>
      </footer>
    </div>
  );
}
