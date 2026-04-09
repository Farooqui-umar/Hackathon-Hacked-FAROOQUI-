"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuizQuestionProps {
  question: string;
  options: string[];
  selectedOption?: string;
  onSelect: (option: string) => void;
  /** When provided, this option will be highlighted green (correct answer reveal) */
  correctOption?: string;
}

export function QuizQuestion({
  question,
  options,
  selectedOption,
  onSelect,
  correctOption,
}: QuizQuestionProps) {
  const labels = ["A", "B", "C", "D"];

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      <Card className="border-none bg-card shadow-sm rounded-3xl">
        <CardContent className="p-12">
          <h2 className="text-2xl font-semibold leading-relaxed text-center">
            {question}
          </h2>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((option, index) => {
          const isSelected = selectedOption === option;
          const isCorrect = correctOption === option;
          const isWrong = isSelected && !isCorrect && correctOption !== undefined;

          return (
            <Button
              key={index}
              variant="secondary"
              className={cn(
                "h-20 text-lg font-medium justify-start px-8 rounded-2xl border-2 transition-all",
                // Default state
                !isSelected && !isCorrect && "border-transparent bg-card hover:bg-accent/50 text-foreground",
                // Selected + correct
                isCorrect && "border-green-500 bg-green-500/10 text-green-700 dark:text-green-400",
                // Selected + wrong
                isWrong && "border-red-400 bg-red-500/10 text-red-700 dark:text-red-400",
                // Selected (no reveal yet)
                isSelected && !correctOption && "border-primary shadow-md bg-primary text-primary-foreground"
              )}
              onClick={() => onSelect(option)}
            >
              <span className="mr-4 opacity-50 font-bold">{labels[index]}.</span>
              {option}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
