"use client";

import { ScoreCircle } from "@/components/ScoreCircle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Home, RotateCcw, XCircle } from "lucide-react";
import Link from "next/link";

const mockResults = [
  { question: "What is the capital of France?", answer: "Paris", correct: true },
  { question: "Which planet is known as the Red Planet?", answer: "Mars", correct: true },
  { question: "What is the largest ocean on Earth?", answer: "Pacific Ocean", correct: false, correction: "Pacific" },
];

export default function ResultsPage() {
  return (
    <div className="min-h-screen bg-background p-6 lg:p-12 max-w-4xl mx-auto w-full flex flex-col items-center space-y-12">
      {/* Top Navigation */}
      <div className="w-full flex justify-start">
        <Link href="/">
          <Button variant="ghost" className="rounded-2xl gap-2 font-bold h-12">
            <Home className="w-4 h-4" />
            Home
          </Button>
        </Link>
      </div>

      {/* Main Score Area */}
      <div className="flex flex-col items-center space-y-8 py-8">
        <h1 className="text-4xl font-black tracking-tight">Quiz Results</h1>
        <ScoreCircle score={8} total={10} />
        <p className="text-xl text-muted-foreground font-medium text-center">
            You're doing great! Keep it up.
        </p>
      </div>

      {/* Review List */}
      <div className="w-full space-y-4">
        <h2 className="text-xl font-bold uppercase tracking-widest text-muted-foreground px-2">
            Review Answers
        </h2>
        {mockResults.map((result, index) => (
          <Card key={index} className="p-6 rounded-3xl border-none shadow-sm bg-card hover:shadow-md transition-shadow">
            <div className="flex gap-4">
              <div className="shrink-0 pt-1">
                {result.correct ? (
                  <CheckCircle2 className="w-8 h-8 text-green-500" />
                ) : (
                  <XCircle className="w-8 h-8 text-destructive" />
                )}
              </div>
              <div className="space-y-4 flex-1">
                <p className="text-lg font-bold leading-tight">{result.question}</p>
                <div className="bg-muted/50 rounded-2xl p-4 border border-border/50">
                    <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        Review
                    </p>
                    <p className="text-foreground/80 font-medium">
                        Correct answer is <span className="text-primary font-bold">{result.answer}</span>
                    </p>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Bottom Button */}
      <div className="w-full pt-8 h-32">
        <Link href="/quiz">
          <Button className="w-full h-20 rounded-[2.5rem] text-2xl font-black gap-3 shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98]">
            <RotateCcw className="w-8 h-8" />
            Retry Quiz
          </Button>
        </Link>
      </div>
    </div>
  );
}
