"use client";

import { Flashcard as FlashcardCard } from "@/components/Flashcard";
import { Button } from "@/components/ui/button";
import { BrainCircuit, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, Suspense } from "react";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import type { Flashcard } from "@/lib/ai";

// ── Inner component (needs useSearchParams inside Suspense) ──────────────────
function FlashcardInner() {
  const searchParams = useSearchParams();

  const cards = useMemo<Flashcard[]>(() => {
    const raw = searchParams.get("data");
    if (!raw) return [];
    try {
      return JSON.parse(decodeURIComponent(raw)) as Flashcard[];
    } catch {
      return [];
    }
  }, [searchParams]);

  const [currentIndex, setCurrentIndex] = useState(1);
  const totalItems = cards.length || 0;

  // No data fallback
  if (cards.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 p-6">
        <p className="text-xl font-semibold text-muted-foreground text-center">
          No flashcard data found. Please go back and generate flashcards first.
        </p>
        <Link href="/">
          <Button className="rounded-2xl font-bold h-12 px-8">
            ← Back to Home
          </Button>
        </Link>
      </div>
    );
  }

  const current = cards[currentIndex - 1];

  return (
    <div className="min-h-screen bg-background flex flex-col p-6 lg:p-12 max-w-4xl mx-auto w-full space-y-12">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {Array.from({ length: totalItems }).map((_, i) => (
            <Button
              key={i + 1}
              variant={currentIndex === i + 1 ? "default" : "secondary"}
              className={cn(
                "w-12 h-12 rounded-xl font-bold transition-all shrink-0",
                currentIndex === i + 1 ? "shadow-md" : "hover:bg-accent/50"
              )}
              onClick={() => setCurrentIndex(i + 1)}
            >
              {i + 1}
            </Button>
          ))}
        </div>
        <Link href={`/quiz?data=${searchParams.get("data") ?? ""}`}>
          <Button
            variant="outline"
            className="rounded-2xl gap-2 font-bold h-12 ml-4"
          >
            <BrainCircuit className="w-4 h-4" />
            Switch Quiz
          </Button>
        </Link>
      </div>

      {/* Main Card Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        {/* Decorational cards behind for depth */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl h-[400px] bg-card/40 rounded-3xl -rotate-3 -z-10 border border-border/10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl h-[400px] bg-card/60 rounded-3xl rotate-2 -z-10 border border-border/20" />

        <FlashcardCard front={current.front} back={current.back} />
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          size="lg"
          className="rounded-3xl font-bold h-20 px-10 gap-2 border-2 text-xl"
          onClick={() => setCurrentIndex(Math.max(1, currentIndex - 1))}
          disabled={currentIndex === 1}
        >
          <ChevronLeft className="w-6 h-6" />
          Prev
        </Button>
        <span className="text-muted-foreground font-bold tracking-widest uppercase text-sm">
          Card {currentIndex} / {totalItems}
        </span>
        <Button
          size="lg"
          className="rounded-3xl font-bold h-20 px-10 gap-2 text-xl shadow-lg"
          onClick={() =>
            setCurrentIndex(Math.min(totalItems, currentIndex + 1))
          }
          disabled={currentIndex === totalItems}
        >
          Next
          <ChevronRight className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}

// ── Page wrapper with Suspense ────────────────────────────────────────────────
export default function FlashcardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <p className="text-lg font-semibold text-muted-foreground animate-pulse">
            Loading flashcards…
          </p>
        </div>
      }
    >
      <FlashcardInner />
    </Suspense>
  );
}
