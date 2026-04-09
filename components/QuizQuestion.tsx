"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface QuizQuestionProps {
  question: string
  options: string[]
  selectedIndex: number | null
  onSelectIndex: (index: number) => void
}

export function QuizQuestion({ 
  question, 
  options, 
  selectedIndex, 
  onSelectIndex 
}: QuizQuestionProps) {
  return (
    <div className="space-y-8 w-full max-w-2xl mx-auto">
      <Card className="p-8 md:p-12 shadow-sm border-2">
        <h2 className="text-xl md:text-2xl font-medium text-center leading-snug">Q. {question}</h2>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((option, i) => {
          const label = String.fromCharCode(65 + i) // A, B, C, D
          const isActive = selectedIndex === i
          
          return (
            <Button
              key={i}
              variant={isActive ? "default" : "outline"}
              className={cn(
                "h-auto min-h-[64px] text-lg border-2 justify-start px-6 py-4 gap-4 transition-all text-left whitespace-normal",
                isActive ? "border-primary shadow-md scale-[1.02]" : "hover:border-primary/50 hover:bg-primary/5"
              )}
              onClick={() => onSelectIndex(i)}
            >
              <span className={cn(
                "font-bold shrink-0 self-start mt-0.5",
                isActive ? "text-primary-foreground" : "text-primary"
              )}>
                {label}.
              </span>
              <span className="leading-tight">{option}</span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}
