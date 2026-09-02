import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  BookOpen,
  Target,
  Lightbulb,
  Info,
  Quote,
  Clock,
  ListChecks,
} from "lucide-react";
import { scrollToId, headerOffset } from "@/lib/motion";
import { LessonStatsChart, type LessonStat } from "@/components/course/LessonStatsChart";
import { LessonInANutshell } from "@/components/course/LessonInANutshell";


/**
 * Renderer treści lekcji.
 * Treść w bazie jest zwykłym tekstem (nagłówek sekcji w osobnej linii,
 * kroki numerowane, akapity). Ten komponent zamienia ją w czytelny,
 * graficzny układ: nagłówki sekcji, oś kroków, boksy z akcentem i
 * wyróżnione liczby.
 */

interface LessonContentProps {
  content: string | null;
  title: string;
}

type Block =
  | { kind: "heading"; text: string }
  | { kind: "steps"; items: string[] }
  | { kind: "bullets"; items: string[] }
  | { kind: "paragraph"; text: string };

const HEADING_MAX_WORDS = 9;

const isHeadingLine = (line: string) => {
  const clean = line.trim();
  if (!clean) return false;
  if (clean.length > 70) return false;
  if (/[.:;!?]$/.test(clean)) return false;
  if (/^\d+[.)]/.test(clean)) return false;
  if (/^[-•*]/.test(clean)) return false;
  return clean.split(/\s+/).length <= HEADING_MAX_WORDS;
};

const parsePlainText = (raw: string): Block[] => {
  const lines = raw.split("\n");
  const blocks: Block[] = [];
  let steps: string[] = [];
  let bullets: string[] = [];
  let paragraph: string[] = [];

  const flushSteps = () => {
    if (steps.length) blocks.push({ kind: "steps", items: steps });
    steps = [];
  };
  const flushBullets = () => {
    if (bullets.length) blocks.push({ kind: "bullets", items: bullets });
    bullets = [];
  };
  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ kind: "paragraph", text: paragraph.join(" ") });
    paragraph = [];
  };
  const flushAll = () => {
    flushSteps();
    flushBullets();
    flushParagraph();
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flushAll();
      continue;
    }

    const numbered = trimmed.match(/^\d+[.)]\s*(.+)$/);
    if (numbered) {
      flushBullets();
      flushParagraph();
      steps.push(numbered[1]);
      continue;
    }

    const bulleted = trimmed.match(/^[-•*]\s*(.+)$/);
    if (bulleted) {
      flushSteps();
      flushParagraph();
      bullets.push(bulleted[1]);
      continue;
    }

    if (isHeadingLine(trimmed)) {
      flushAll();
      blocks.push({ kind: "heading", text: trimmed });
      continue;
    }

    flushSteps();
    flushBullets();
    paragraph.push(trimmed);
  }

  flushAll();
  return blocks;
};

/** Boksy z akcentem dla powtarzalnych sekcji kursu. */
const accentFor = (heading: string) => {
  const key = heading.toLowerCase();
  if (key.includes("zadanie")) {
    return {
      icon: Target,
      className: "border-primary/30 bg-primary/5",
      iconClass: "text-primary",
      label: "Do zrobienia",
    };
  }
  if (key.includes("zapamiętaj") || key.includes("podsumowanie")) {
    return {
      icon: Lightbulb,
      className: "border-emerald-500/30 bg-emerald-500/5",
      iconClass: "text-emerald-600",
      label: "Klucz lekcji",
    };
  }
  if (key.includes("dlaczego") || key.includes("ważne")) {
    return {
      icon: Info,
      className: "border-border bg-muted/40",
      iconClass: "text-primary",
      label: "Kontekst",
    };
  }
  return null;
};

/** Wyciąga do 4 wyrażeń liczbowych, żeby pokazać je jako grafikę „w liczbach”. */
const STAT_REGEX =
  /\b(\d+)(?:\s?[-–]\s?(\d+))?\s?(sekund\w*|minut\w*|godzin\w*|dni|dzień|tygodn\w*|miesi\w*|lat\w*|%|zł|papieros\w*)/gi;

const normalizeUnit = (unit: string) => {
  const key = unit.toLowerCase();
  if (key.startsWith("sekund")) return "sekundy";
  if (key.startsWith("minut")) return "minuty";
  if (key.startsWith("godzin")) return "godziny";
  if (key.startsWith("dni") || key.startsWith("dzień")) return "dni";
  if (key.startsWith("tygodn")) return "tygodnie";
  if (key.startsWith("miesi")) return "miesiące";
  if (key.startsWith("lat")) return "lata";
  if (key.startsWith("papieros")) return "papierosy";
  return key;
};

/** Wyciąga do 4 wyrażeń liczbowych wraz z kontekstem, do wykresu „w liczbach”. */
const extractStats = (raw: string): LessonStat[] => {
  const sentences = raw
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const found: Omit<LessonStat, "scale">[] = [];

  for (const sentence of sentences) {
    STAT_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = STAT_REGEX.exec(sentence)) !== null) {
      const from = parseInt(match[1], 10);
      const to = match[2] ? parseInt(match[2], 10) : null;
      const unit = normalizeUnit(match[3]);
      const label = match[0].replace(/\s+/g, " ").trim();
      if (found.some((item) => item.label.toLowerCase() === label.toLowerCase())) continue;
      found.push({
        label,
        value: to ? (from + to) / 2 : from,
        unit,
        context: sentence.length > 220 ? `${sentence.slice(0, 217)}…` : sentence,
      });
      if (found.length === 4) break;
    }
    if (found.length === 4) break;
  }

  if (found.length < 2) return [];

  // Długość słupka liczona względem największej wartości w tej samej jednostce,
  // żeby porównanie było uczciwe mimo różnych jednostek.
  return found.map((stat) => {
    const max = Math.max(...found.filter((item) => item.unit === stat.unit).map((item) => item.value));
    return { ...stat, scale: max > 0 ? Math.max(12, Math.round((stat.value / max) * 100)) : 100 };
  });
};


const readingTime = (raw: string) => Math.max(1, Math.round(raw.split(/\s+/).length / 180));

const firstSentence = (text: string, max = 200) => {
  const sentence = text.split(/(?<=[.!?])\s+/)[0] || text;
  return sentence.length > max ? `${sentence.slice(0, max - 1)}…` : sentence;
};

/** Wyciąga najważniejsze informacje do infografiki „Lekcja w pigułce”. */
const buildNutshell = (blocks: Block[]) => {
  const sections: { heading: string; texts: string[] }[] = [];
  let current: { heading: string; texts: string[] } | null = null;

  for (const block of blocks) {
    if (block.kind === "heading") {
      current = { heading: block.text, texts: [] };
      sections.push(current);
      continue;
    }
    if (!current) {
      current = { heading: "", texts: [] };
      sections.push(current);
    }
    if (block.kind === "paragraph") current.texts.push(block.text);
    if (block.kind === "steps" || block.kind === "bullets") current.texts.push(...block.items);
  }

  const find = (needle: string) =>
    sections.find((section) => section.heading.toLowerCase().includes(needle));

  const takeawaySection = find("zapamiętaj") || find("podsumowanie");
  const taskSection = find("zadanie");

  const skip = ["zapamiętaj", "podsumowanie", "zadanie", "przykład", "co robisz"];
  const points = sections
    .filter(
      (section) =>
        section.heading &&
        section.texts.length &&
        !skip.some((word) => section.heading.toLowerCase().includes(word))
    )
    .slice(0, 3)
    .map((section) => firstSentence(section.texts[0]));

  return {
    keyTakeaway: takeawaySection?.texts[0] ? firstSentence(takeawaySection.texts[0], 260) : null,
    points,
    task: taskSection?.texts[0] ? firstSentence(taskSection.texts[0], 220) : null,
  };
};

const slugify = (text: string, index: number) =>
  `sekcja-${index}-${text
    .toLowerCase()
    .replace(/[^a-z0-9ąćęłńóśźż]+/gi, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40)}`;

export const LessonContent = ({ content, title }: LessonContentProps) => {
  const raw = (content || "").trim();
  const isMarkdown = /(^|\n)\s{0,3}(#{1,6}\s|\|.+\||```)/.test(raw);

  const blocks = useMemo(() => (raw && !isMarkdown ? parsePlainText(raw) : []), [raw, isMarkdown]);
  const stats = useMemo(() => (raw ? extractStats(raw) : []), [raw]);
  const nutshell = useMemo(() => buildNutshell(blocks), [blocks]);

  const headings = useMemo(
    () =>
      blocks
        .map((block, index) =>
          block.kind === "heading" ? { text: block.text, id: slugify(block.text, index) } : null
        )
        .filter((item): item is { text: string; id: string } => Boolean(item)),
    [blocks]
  );

  const [activeId, setActiveId] = useState<string | null>(null);

  // Podświetlanie aktualnie czytanej sekcji (scroll spy).
  useEffect(() => {
    if (headings.length < 2) return;
    const nodes = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (!nodes.length) return;

    setActiveId((current) => current ?? headings[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) {
          setActiveId(visible[0].target.id);
          return;
        }
        // Nic nie jest widoczne — wybierz ostatnią sekcję powyżej ekranu.
        const above = nodes.filter((node) => node.getBoundingClientRect().top < headerOffset() + 8);
        if (above.length) setActiveId(above[above.length - 1].id);
      },
      { rootMargin: `-${headerOffset() + 8}px 0px -60% 0px`, threshold: [0, 1] }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [headings]);

  if (!raw) {
    return <p className="text-muted-foreground">Treść tej lekcji pojawi się wkrótce.</p>;
  }

  const goToSection = (id: string) => {
    setActiveId(id);
    scrollToId(id);
  };

  return (
    <article className="space-y-6 md:space-y-8">
      <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Materiał lekcji
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {readingTime(raw)} min czytania
        </span>
      </div>

      <LessonInANutshell
        title={title}
        keyTakeaway={nutshell.keyTakeaway}
        points={nutshell.points}
        task={nutshell.task}
        stats={stats}
        readingMinutes={readingTime(raw)}
      />

      <LessonStatsChart stats={stats} />

      {headings.length > 1 && (
        <nav
          aria-label="Spis treści lekcji"
          className="rounded-xl border border-border bg-muted/30 p-4 md:sticky md:top-20 md:z-10 md:backdrop-blur"
        >
          <div className="flex items-center gap-2 text-xs md:text-sm font-medium text-muted-foreground mb-2">
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            W tej lekcji
          </div>
          <ul className="flex flex-wrap gap-2">
            {headings.map((heading) => {
              const isActive = activeId === heading.id;
              return (
                <li key={heading.id}>
                  <button
                    type="button"
                    onClick={() => goToSection(heading.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`inline-block rounded-full border px-3 py-1.5 text-xs md:text-sm transition-colors ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground font-medium"
                        : "border-border bg-background text-foreground hover:border-primary/50"
                    }`}
                  >
                    {heading.text}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}


      {isMarkdown ? (
        <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-xl prose-a:text-primary">
          <ReactMarkdown>{raw}</ReactMarkdown>
        </div>
      ) : (
        <div className="space-y-5 md:space-y-6">
          {blocks.map((block, index) => {
            if (block.kind === "heading") {
              const accent = accentFor(block.text);
              const Icon = accent?.icon ?? Quote;
              return (
                <h2
                  key={`h-${index}`}
                  id={slugify(block.text, index)}
                  className="scroll-mt-24 flex items-center gap-3 pt-2 text-lg md:text-xl font-bold text-foreground"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                      accent ? accent.className : "border-primary/25 bg-primary/5"
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className={`h-4 w-4 ${accent ? accent.iconClass : "text-primary"}`} />
                  </span>
                  <span className="flex-1">{block.text}</span>
                </h2>
              );
            }

            if (block.kind === "steps") {
              return (
                <ol key={`s-${index}`} className="space-y-3">
                  {block.items.map((item, stepIndex) => (
                    <li
                      key={`${index}-${stepIndex}`}
                      className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-3 md:p-4"
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary"
                        aria-hidden="true"
                      >
                        {stepIndex + 1}
                      </span>
                      <p className="flex-1 text-sm md:text-base leading-relaxed text-foreground/90">{item}</p>
                    </li>
                  ))}
                </ol>
              );
            }

            if (block.kind === "bullets") {
              return (
                <ul key={`b-${index}`} className="space-y-2">
                  {block.items.map((item, bulletIndex) => (
                    <li
                      key={`${index}-${bulletIndex}`}
                      className="flex items-start gap-3 text-sm md:text-base leading-relaxed text-foreground/90"
                    >
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                      <span className="flex-1">{item}</span>
                    </li>
                  ))}
                </ul>
              );
            }

            const previousHeading = [...blocks.slice(0, index)]
              .reverse()
              .find((item) => item.kind === "heading") as { kind: "heading"; text: string } | undefined;
            const accent = previousHeading ? accentFor(previousHeading.text) : null;

            if (accent) {
              const Icon = accent.icon;
              return (
                <div
                  key={`p-${index}`}
                  className={`rounded-xl border p-4 md:p-5 ${accent.className}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${accent.iconClass}`} aria-hidden="true" />
                    <div className="flex-1 space-y-1">
                      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {accent.label}
                      </span>
                      <p className="text-sm md:text-base leading-relaxed text-foreground/90">{block.text}</p>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <p
                key={`p-${index}`}
                className="text-sm md:text-base leading-relaxed text-foreground/90"
              >
                {block.text}
              </p>
            );
          })}
        </div>
      )}

      <p className="sr-only">Koniec materiału lekcji {title}.</p>
    </article>
  );
};
