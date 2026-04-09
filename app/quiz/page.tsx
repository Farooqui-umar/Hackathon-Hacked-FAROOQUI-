"use client";

import { QuizQuestion } from "@/components/QuizQuestion";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useMemo, useState, Suspense } from "react";
import type { QuizQuestion as QuizQuestionType } from "@/lib/ai";

// ── Inner component (needs useSearchParams inside Suspense) ──────────────────
function QuizInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Parse data from URL
  const questions = useMemo<QuizQuestionType[]>(() => {
    const raw = searchParams.get("data");
    if (!raw) return [];
    try {
      return JSON.parse(decodeURIComponent(raw)) as QuizQuestionType[];
    } catch {
      return [];
    }
  }, [searchParams]);

  const totalSteps = questions.length || 10;
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedIndexes, setSelectedIndexes] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const current = questions[currentStep - 1];

  const handleSelect = (optionStr: string) => {
    if (submitted) return;
    // Match option string back to index
    const idx = current?.options.findIndex((o) => o === optionStr) ?? -1;
    if (idx !== -1)
      setSelectedIndexes((prev) => ({ ...prev, [currentStep]: idx }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep((s) => s + 1);
    } else {
      // Calculate score and go to results
      const score = questions.reduce((acc, q, i) => {
        return acc + (selectedIndexes[i + 1] === q.correctIndex ? 1 : 0);
      }, 0);
      // Pass score and total via URL
      router.push(`/results?score=${score}&total=${totalSteps}`);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  };

  // No data fallback
  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 p-6">
        <p className="text-xl font-semibold text-muted-foreground text-center">
          No quiz data found. Please go back and generate a quiz first.
        </p>
        <Link href="/">
          <Button className="rounded-2xl font-bold h-12 px-8">
            ← Back to Home
          </Button>
        </Link>
      </div>
    );
  }

  const selectedIndex = selectedIndexes[currentStep];
  const selectedOption =
    current && selectedIndex !== undefined
      ? current.options[selectedIndex]
      : undefined;

  const isCorrect =
    selectedIndex !== undefined && current
      ? selectedIndex === current.correctIndex
      : null;

  return (
    <div className="min-h-screen bg-background flex flex-col p-6 lg:p-12 max-w-5xl mx-auto w-full space-y-12">
      {/* Top Header */}
      <div className="flex items-center gap-8">
        <div className="flex-1 space-y-2">
          <div className="flex justify-between text-sm font-bold uppercase tracking-widest text-muted-foreground mb-2">
            <span>
              Question {currentStep} of {totalSteps}
            </span>
            <span>{Math.round((currentStep / totalSteps) * 100)}%</span>
          </div>
          <Progress
            value={(currentStep / totalSteps) * 100}
            className="h-3 rounded-full"
          />
        </div>
        <Link href={`/flashcard?data=${searchParams.get("data") ?? ""}`}>
          <Button variant="outline" className="rounded-2xl gap-2 font-bold h-12">
            <BookOpen className="w-4 h-4" />
            Switch Flash
          </Button>
        </Link>
      </div>

      {/* Question Area */}
      <div className="flex-1 flex flex-col items-center gap-6">
        <QuizQuestion
          question={current.question}
          options={current.options as string[]}
          selectedOption={selectedOption}
          onSelect={handleSelect}
          correctOption={
            submitted || selectedIndex !== undefined
              ? current.options[current.correctIndex]
              : undefined
          }
        />

        {/* Answer feedback */}
        {selectedIndex !== undefined && isCorrect !== null && (
          <div
            className={`w-full max-w-3xl mx-auto rounded-2xl px-6 py-4 flex items-start gap-3 ${
              isCorrect
                ? "bg-green-500/10 text-green-700 dark:text-green-400"
                : "bg-red-500/10 text-red-700 dark:text-red-400"
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 mt-0.5 shrink-0" />
            )}
            <div className="text-sm font-medium leading-relaxed">
              {isCorrect ? (
                <span>Correct! </span>
              ) : (
                <span>
                  Incorrect. The correct answer is{" "}
                  <strong>{current.options[current.correctIndex]}</strong>
                  {". "}
                </span>
              )}
              {current.explanation}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="flex justify-between items-center pt-8">
        <Button
          variant="ghost"
          size="lg"
          onClick={handlePrev}
          disabled={currentStep === 1}
          className="rounded-2xl font-bold gap-2 text-lg h-16 px-8 transition-all hover:bg-accent/50"
        >
          <ArrowLeft className="w-5 h-5" />
          Previous
        </Button>
        <Button
          size="lg"
          onClick={handleNext}
          className="rounded-2xl font-black gap-2 text-xl h-16 px-12 transition-all hover:scale-105 active:scale-95 shadow-lg"
        >
          {currentStep === totalSteps ? "Finish" : "Next"}
          <ArrowRight className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}

// ── Page wrapper with Suspense (required for useSearchParams in App Router) ──
export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <p className="text-lg font-semibold text-muted-foreground animate-pulse">
            Loading quiz…
          </p>
        </div>
      }
    >
      <QuizInner />
    </Suspense>
  );
}
