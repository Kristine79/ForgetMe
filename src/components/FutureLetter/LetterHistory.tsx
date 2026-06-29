/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React, { useState, useMemo } from "react";
import {
  Search,
  Filter,
  Calendar,
  Trash2,
  Eye,
  SortAsc,
  SortDesc,
  Mail,
  MailOpen,
  Clock,
  Heart,
  Star,
  ThumbsUp,
  Sparkles,
  X,
  ChevronDown,
} from "lucide-react";
import { LetterEnvelope } from "./LetterEnvelope";
import type { FutureLetter, LetterMood } from "../../types/letters";

// Inline UI components
const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={`bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border border-white/5 text-text-main ${className || ""}`}
    {...props}
  />
));
Card.displayName = "Card";

const Button = ({ children, variant, size, className, ...props }: any) => {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer";
  const variants: any = {
    ghost:
      "hover:bg-bg-inner text-text-main/70 hover:text-text-main",
    outline:
      "border border-white/5 hover:bg-bg-inner",
    default:
      "bg-brand text-white hover:bg-brand-dark",
  };
  const sizes: any = {
    sm: "h-9 px-3 text-sm",
    default: "h-10 px-4 py-2",
    icon: "h-10 w-10",
  };
  return (
    <button
      className={`${base} ${variants[variant || "default"]} ${sizes[size || "default"]} ${className || ""}`}
      {...props}
    >
      {children}
    </button>
  );
};

const Badge = ({ children, variant, className, ...props }: any) => {
  return (
    <div
      className={`inline-flex items-center rounded-full border border-white/5 px-2.5 py-0.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ""}`}
      {...props}
    >
      {children}
    </div>
  );
};

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={`flex h-10 w-full rounded-md border border-white/5 bg-bg-inner px-4 py-3 text-base rounded-2xl shadow-inner text-text-main placeholder:text-text-main/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${className || ""}`}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

interface LetterHistoryProps {
  letters: FutureLetter[];
  onSelectLetter?: (letter: FutureLetter) => void;
  onDeleteLetter?: (letterId: string) => void;
}

type FilterStatus = "all" | "waiting" | "delivered" | "read";
type SortField = "date" | "title" | "mood";
type SortOrder = "asc" | "desc";

const MOOD_LABELS: Record<LetterMood, string> = {
  hopeful: "Надежда",
  grateful: "Благодарность",
  determined: "Решимость",
  honest: "Честность",
  forgiving: "Прощение",
};

const REACTION_EMOJIS: Record<string, string> = {
  "❤️": "Любовь",
  "😭": "Тронут(а)",
  "😊": "Радость",
  "🌟": "Вдохновение",
  "💪": "Сила",
  "🫂": "Поддержка",
  "😌": "Спокойствие",
  "🔥": "Мотивация",
};

export const LetterHistory: React.FC<LetterHistoryProps> = ({
  letters,
  onSelectLetter,
  onDeleteLetter,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [filterMood, setFilterMood] = useState<LetterMood | "all">("all");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [expandedLetterId, setExpandedLetterId] = useState<string | null>(null);

  // Фильтрация и сортировка
  const filteredLetters = useMemo(() => {
    let result = [...letters];

    // Поиск
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.content.toLowerCase().includes(q),
      );
    }

    // Статус
    if (filterStatus === "waiting") {
      result = result.filter((l) => !l.isRead && l.deliveryDate > Date.now());
    } else if (filterStatus === "delivered") {
      result = result.filter((l) => !l.isRead && l.deliveryDate <= Date.now());
    } else if (filterStatus === "read") {
      result = result.filter((l) => l.isRead);
    }

    // Настроение
    if (filterMood !== "all") {
      result = result.filter((l) => l.mood === filterMood);
    }

    // Сортировка
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "date":
          comparison = a.writtenAt - b.writtenAt;
          break;
        case "title":
          comparison = a.title.localeCompare(b.title);
          break;
        case "mood":
          comparison = a.mood.localeCompare(b.mood);
          break;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

    return result;
  }, [letters, searchQuery, filterStatus, filterMood, sortField, sortOrder]);

  // Статистика
  const stats = useMemo(
    () => ({
      total: letters.length,
      waiting: letters.filter((l) => !l.isRead && l.deliveryDate > Date.now())
        .length,
      delivered: letters.filter(
        (l) => !l.isRead && l.deliveryDate <= Date.now(),
      ).length,
      read: letters.filter((l) => l.isRead).length,
    }),
    [letters],
  );

  const handleDelete = (e: React.MouseEvent, letterId: string) => {
    e.stopPropagation();
    onDeleteLetter?.(letterId);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setFilterStatus("all");
    setFilterMood("all");
  };

  const hasFilters =
    searchQuery || filterStatus !== "all" || filterMood !== "all";

  return (
    <div className="space-y-4">
      {/* Статистика */}
      <div className="grid grid-cols-4 gap-2">
        <Card
          className="p-2 text-center cursor-pointer hover:shadow-md transition-all border-none bg-bg-inner/50"
          onClick={() => setFilterStatus("all")}
        >
          <div className="text-2xl font-bold tracking-tight text-text-main">
            {stats.total}
          </div>
          <div className="text-[10px] text-text-main/40 uppercase font-bold tracking-wider">Всего</div>
        </Card>
        <Card
          className="p-2 text-center cursor-pointer hover:shadow-md transition-all border-none bg-bg-inner/50"
          onClick={() => setFilterStatus("waiting")}
        >
          <div className="text-2xl font-bold tracking-tight text-brand">
            {stats.waiting}
          </div>
          <div className="text-[10px] text-text-main/40 uppercase font-bold tracking-wider">В пути</div>
        </Card>
        <Card
          className="p-2 text-center cursor-pointer hover:shadow-md transition-all border-none bg-bg-inner/50"
          onClick={() => setFilterStatus("delivered")}
        >
          <div className="text-2xl font-bold tracking-tight text-brand">
            {stats.delivered}
          </div>
          <div className="text-[10px] text-text-main/40 uppercase font-bold tracking-wider">Доставлено</div>
        </Card>
        <Card
          className="p-2 text-center cursor-pointer hover:shadow-md transition-all border-none bg-bg-inner/50"
          onClick={() => setFilterStatus("read")}
        >
          <div className="text-2xl font-bold tracking-tight text-brand">
            {stats.read}
          </div>
          <div className="text-[10px] text-text-main/40 uppercase font-bold tracking-wider">Прочитано</div>
        </Card>
      </div>

      {/* Поиск и фильтры */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-main/20" />
          <Input
            className="pl-9"
            placeholder="Поиск писем..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className="absolute right-3 top-1/2 -translate-y-1/2"
              onClick={() => setSearchQuery("")}
            >
              <X strokeWidth={1.5} className="w-4 h-4 text-text-main/40" />
            </button>
          )}
        </div>
        <Button
          variant={showFilters ? "default" : "outline"}
          size="icon"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className={`w-4 h-4 ${showFilters ? "text-white" : "text-brand"}`} />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
        >
          {sortOrder === "asc" ? (
            <SortAsc className="w-4 h-4 text-brand" />
          ) : (
            <SortDesc className="w-4 h-4 text-brand" />
          )}
        </Button>
      </div>

      {/* Панель фильтров */}
      {showFilters && (
        <Card className="p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold uppercase tracking-wider">
              Фильтры
            </span>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-sm"
              >
                <X strokeWidth={1.5} className="w-3 h-3 mr-1" /> Сбросить
              </Button>
            )}
          </div>

          <div>
            <label className="text-sm text-text-main/40 mb-1 block uppercase font-bold tracking-wider">Статус</label>
            <div className="flex flex-wrap gap-1">
              {[
                { value: "all" as FilterStatus, label: "Все" },
                { value: "waiting" as FilterStatus, label: "⏳ В пути" },
                { value: "delivered" as FilterStatus, label: "📬 Доставлено" },
                { value: "read" as FilterStatus, label: "✅ Прочитано" },
              ].map((s) => (
                <button
                  key={s.value}
                  onClick={() => setFilterStatus(s.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                    filterStatus === s.value
                      ? "bg-brand text-white"
                      : "bg-bg-inner text-text-main/40 hover:bg-bg-inner/80"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-text-main/40 mb-1 block uppercase font-bold tracking-wider">
              Настроение
            </label>
            <div className="flex flex-wrap gap-1">
              <button
                onClick={() => setFilterMood("all")}
                className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                  filterMood === "all"
                    ? "bg-brand text-white"
                    : "bg-bg-inner text-text-main/40 hover:bg-bg-inner/80"
                }`}
              >
                Все
              </button>
              {(Object.entries(MOOD_LABELS) as [LetterMood, string][]).map(
                ([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setFilterMood(key as LetterMood)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                      filterMood === key
                        ? "bg-brand text-white"
                        : "bg-bg-inner text-text-main/40 hover:bg-bg-inner/80"
                    }`}
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
          </div>

          <div>
            <label className="text-sm text-zinc-500 mb-1 block">
              Сортировка
            </label>
            <select
              className="w-full text-sm rounded-xl border border-white/5 bg-bg-inner p-1.5 text-text-main outline-none focus:ring-1 focus:ring-brand"
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
            >
              <option value="date">По дате</option>
              <option value="title">По названию</option>
              <option value="mood">По настроению</option>
            </select>
          </div>
        </Card>
      )}

      {/* Результаты */}
      {filteredLetters.length === 0 ? (
        <div className="text-center py-12 bg-bg-card rounded-2xl border border-dashed border-white/5">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-text-main/40">
            {letters.length === 0
              ? "У тебя пока нет писем"
              : "Писем не найдено"}
          </p>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="mt-2 text-brand"
            >
              Сбросить фильтры
            </Button>
          )}
        </div>
      ) : (
        <>
          <p className="text-[10px] text-text-main/30 uppercase font-bold tracking-widest">
            Найдено: {filteredLetters.length} писем
          </p>
          <div className="space-y-2">
            {filteredLetters.map((letter) => (
              <div key={letter.id} className="relative group">
                <LetterEnvelope
                  letter={letter}
                  onClick={() => {
                    if (expandedLetterId === letter.id) {
                      setExpandedLetterId(null);
                    } else {
                      setExpandedLetterId(letter.id);
                      onSelectLetter?.(letter);
                    }
                  }}
                  animation={letter.isRead ? "opened" : "sealed"}
                />

                {/* Кнопка удаления */}
                <button
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-white group"
                  onClick={(e) => handleDelete(e, letter.id)}
                >
                  <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5 text-red-500 group-hover:text-white" />
                </button>

                {/* Расширенная информация */}
                {expandedLetterId === letter.id && (
                  <Card className="p-4 -mt-2 pt-6 border-t-0 rounded-t-none bg-bg-inner/30 border-white/5">
                    {letter.isRead && letter.reaction && (
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-sm font-bold uppercase tracking-wider text-text-main/40">Реакция:</span>
                        <span className="text-xl">{letter.reaction}</span>
                        <span className="text-xs text-text-main/30 font-medium">
                          {REACTION_EMOJIS[letter.reaction] || ""}
                        </span>
                      </div>
                    )}
                    {letter.isRead && letter.reflection && (
                      <div className="text-sm text-text-main/60 italic leading-relaxed border-l-2 border-brand/20 pl-3">
                        "{letter.reflection}"
                      </div>
                    )}
                    {!letter.isRead && (
                      <div className="text-sm text-text-main/40 flex items-center gap-2">
                        <Clock strokeWidth={1.5} className="w-4 h-4 text-brand" />
                        <span>Доставка:</span>
                        <span className="font-bold text-text-main/60">
                          {new Date(letter.deliveryDate).toLocaleDateString(
                            "ru-RU",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            },
                          )}
                        </span>
                      </div>
                    )}
                  </Card>
                )}
              </div>
            ))}
          </div>

          {/* Показать больше */}
          {filteredLetters.length > 20 && (
            <Button variant="outline" className="w-full text-xs font-bold uppercase tracking-widest text-brand">
              Показать больше
              <ChevronDown strokeWidth={1.5} className="w-3 h-3 ml-1" />
            </Button>
          )}
        </>
      )}
    </div>
  );
};
