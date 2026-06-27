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
    className={`rounded-2xl border border-zinc-200 bg-white text-zinc-950 shadow dark:border-zinc-800 dark:bg-[#0f0f0f] dark:text-zinc-50 ${className || ""}`}
    {...props}
  />
));
Card.displayName = "Card";

const Button = ({ children, variant, size, className, ...props }: any) => {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
  const variants: any = {
    ghost:
      "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200",
    outline:
      "border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800",
    default:
      "bg-zinc-900 text-white hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900",
  };
  const sizes: any = {
    sm: "h-9 px-3 text-xs",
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
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ""}`}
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
      className={`flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-[#0f0f0f] dark:ring-offset-zinc-950 dark:placeholder:text-zinc-400 dark:focus-visible:ring-zinc-300 ${className || ""}`}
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
          className="p-2 text-center cursor-pointer hover:shadow-md transition-all"
          onClick={() => setFilterStatus("all")}
        >
          <div className="text-xl font-bold tracking-tight text-gray-600">
            {stats.total}
          </div>
          <div className="text-[10px] text-gray-500">Всего</div>
        </Card>
        <Card
          className="p-2 text-center cursor-pointer hover:shadow-md transition-all"
          onClick={() => setFilterStatus("waiting")}
        >
          <div className="text-xl font-bold tracking-tight text-purple-500">
            {stats.waiting}
          </div>
          <div className="text-[10px] text-gray-500">В пути</div>
        </Card>
        <Card
          className="p-2 text-center cursor-pointer hover:shadow-md transition-all"
          onClick={() => setFilterStatus("delivered")}
        >
          <div className="text-xl font-bold tracking-tight text-purple-500">
            {stats.delivered}
          </div>
          <div className="text-[10px] text-gray-500">Доставлено</div>
        </Card>
        <Card
          className="p-2 text-center cursor-pointer hover:shadow-md transition-all"
          onClick={() => setFilterStatus("read")}
        >
          <div className="text-xl font-bold tracking-tight text-purple-500">
            {stats.read}
          </div>
          <div className="text-[10px] text-gray-500">Прочитано</div>
        </Card>
      </div>

      {/* Поиск и фильтры */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -tranzinc-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            className="pl-9"
            placeholder="Поиск писем..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className="absolute right-3 top-1/2 -tranzinc-y-1/2"
              onClick={() => setSearchQuery("")}
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>
        <Button
          variant={showFilters ? "default" : "outline"}
          size="icon"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
        >
          {sortOrder === "asc" ? (
            <SortAsc className="w-4 h-4" />
          ) : (
            <SortDesc className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Панель фильтров */}
      {showFilters && (
        <Card className="p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Фильтры</span>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-xs"
              >
                <X className="w-3 h-3 mr-1" /> Сбросить
              </Button>
            )}
          </div>

          <div>
            <label className="text-xs text-gray-500 mb-1 block">Статус</label>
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
                  className={`px-2 py-1 rounded-full text-xs ${
                    filterStatus === s.value
                      ? "bg-purple-100 dark:bg-purple-900/50 text-purple-700"
                      : "bg-gray-100 dark:bg-gray-800"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-500 mb-1 block">
              Настроение
            </label>
            <div className="flex flex-wrap gap-1">
              <button
                onClick={() => setFilterMood("all")}
                className={`px-2 py-1 rounded-full text-xs ${
                  filterMood === "all"
                    ? "bg-purple-100 dark:bg-purple-900/50 text-purple-700"
                    : "bg-gray-100 dark:bg-gray-800"
                }`}
              >
                Все
              </button>
              {(Object.entries(MOOD_LABELS) as [LetterMood, string][]).map(
                ([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setFilterMood(key as LetterMood)}
                    className={`px-2 py-1 rounded-full text-xs ${
                      filterMood === key
                        ? "bg-purple-100 dark:bg-purple-900/50 text-purple-700"
                        : "bg-gray-100 dark:bg-gray-800"
                    }`}
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-500 mb-1 block">
              Сортировка
            </label>
            <select
              className="w-full text-xs rounded-xl border p-1.5"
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
        <div className="text-center py-12">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-gray-500 dark:text-gray-400">
            {letters.length === 0
              ? "У тебя пока нет писем"
              : "Писем не найдено"}
          </p>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="mt-2"
            >
              Сбросить фильтры
            </Button>
          )}
        </div>
      ) : (
        <>
          <p className="text-xs text-gray-400">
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
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full bg-white/80 dark:bg-gray-800/80 hover:bg-red-100 dark:hover:bg-red-900/50"
                  onClick={(e) => handleDelete(e, letter.id)}
                >
                  <Trash2 className="w-3 h-3 text-red-500" />
                </button>

                {/* Расширенная информация */}
                {expandedLetterId === letter.id && (
                  <Card className="p-3 -mt-1 border-t-0 rounded-t-none bg-gray-50 dark:bg-gray-800/50">
                    {letter.isRead && letter.reaction && (
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm">Реакция:</span>
                        <span className="text-lg">{letter.reaction}</span>
                        <span className="text-xs text-gray-500">
                          {REACTION_EMOJIS[letter.reaction] || ""}
                        </span>
                      </div>
                    )}
                    {letter.isRead && letter.reflection && (
                      <div className="text-xs text-gray-600 dark:text-gray-300 italic">
                        "{letter.reflection}"
                      </div>
                    )}
                    {!letter.isRead && (
                      <div className="text-xs text-gray-500">
                        <Clock className="w-3 h-3 inline mr-1" />
                        Доставка:{" "}
                        {new Date(letter.deliveryDate).toLocaleDateString(
                          "ru-RU",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          },
                        )}
                      </div>
                    )}
                  </Card>
                )}
              </div>
            ))}
          </div>

          {/* Показать больше */}
          {filteredLetters.length > 20 && (
            <Button variant="ghost" className="w-full text-xs">
              Показать больше
              <ChevronDown className="w-3 h-3 ml-1" />
            </Button>
          )}
        </>
      )}
    </div>
  );
};
