"use client"

import { Button } from "@/components/ui/button"
import { ScoreCircle } from "@/components/ScoreCircle"
import { Card } from "@/components/ui/card"
import { CheckCircle2, XCircle, Home, RefreshCcw, BookOpen } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useMemo, Suspense } from "react"
import { cn } from "@/lib/utils"

function ResultsContent() {
  const searchParams = useSearchParams()

  const { questions, userAnswers, score, correctCount, totalQuestions } = useMemo(() => {
    try {
      const dataRaw = searchParams.get("data")
      const answersRaw = searchParams.get("answers")
      
      if (!dataRaw || !answersRaw) return { questions: [], userAnswers: [], score: 0, correctCount: 0, totalQuestions: 0 }
      
      const q = JSON.parse(decodeURIComponent(dataRaw))
      const a = JSON.parse(decodeURIComponent(answersRaw))
      
      const total = q.length
      const correct = q.filter((question: any, i: number) => question.correctIndex === a[i]).length
      const calculatedScore = Math.round((correct / total) * 10)
      
      return { 
        questions: q, 
        userAnswers: a, 
        score: calculatedScore, 
        correctCount: correct, 
        totalQuestions: total 
      }
    } catch (e) {
      console.error("Error parsing results data", e)
      return { questions: [], userAnswers: [], score: 0, correctCount: 0, totalQuestions: 0 }
    }
  }, [searchParams])

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold mb-4">No Results Found</h2>
        <p className="opacity-70 mb-8">Please complete a quiz first to see your results.</p>
        <Link href="/">
          <Button className="rounded-full px-8 h-12 shadow-md">Back to Home</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto space-y-12">
        {/* Top Header */}
        <div className="flex justify-between items-center">
          <Link href="/">
            <Button variant="outline" size="sm" className="gap-2 border-2 rounded-full px-4 font-medium transition-hover">
              <Home className="w-4 h-4" />
              Home
            </Button>
          </Link>
          
          <Link href={`/flashcard?data=${searchParams.get("data")}`}>
            <Button variant="outline" size="sm" className="gap-2 border-2 rounded-full px-4 font-medium transition-hover">
              <BookOpen className="w-4 h-4" />
              Study Flashcards
            </Button>
          </Link>
        </div>

        {/* Score Display */}
        <div className="text-center space-y-4">
          <ScoreCircle score={correctCount} total={totalQuestions} />
          <h2 className="text-2xl font-bold">Quiz Complete!</h2>
          <p className="text-muted-foreground">
            You got {correctCount} out of {totalQuestions} questions correct.
          </p>
        </div>

        {/* Review List */}
        <div className="space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground ml-2">Review Answers</h3>
          <div className="space-y-4">
            {questions.map((item: any, i: number) => {
              const isCorrect = item.correctIndex === userAnswers[i]
              const userChoice = item.options[userAnswers[i]]
              const correctChoice = item.options[item.correctIndex]
              
              return (
                <Card key={i} className={cn(
                  "p-6 border-2 shadow-sm transition-all",
                  isCorrect ? "hover:border-green-500/50" : "hover:border-red-500/50"
                )}>
                  <div className="flex gap-4 items-start">
                    {isCorrect ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500 mt-1 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500 mt-1 flex-shrink-0" />
                    )}
                    <div className="space-y-3 w-full">
                      <p className="font-semibold text-lg leading-tight">{item.question}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div className={cn(
                          "p-3 rounded-lg border",
                          isCorrect ? "bg-green-500/10 border-green-500/20" : "bg-red-500/10 border-red-500/20"
                        )}>
                          <span className="font-bold block mb-1 opacity-70">Your Answer:</span>
                          <span className={isCorrect ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}>
                            {userChoice || "Skipped"}
                          </span>
                        </div>
                        {!isCorrect && (
                          <div className="p-3 rounded-lg border bg-green-500/10 border-green-500/20">
                            <span className="font-bold block mb-1 opacity-70">Correct Answer:</span>
                            <span className="text-green-700 dark:text-green-400">{correctChoice}</span>
                          </div>
                        )}
                      </div>
                      {item.explanation && (
                        <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-md italic">
                          <span className="font-bold not-italic mr-1">Explanation:</span>
                          {item.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-center pb-12">
          <Link href={`/quiz?data=${searchParams.get("data")}`}>
            <Button size="lg" className="h-16 px-12 text-xl font-bold shadow-xl gap-3 rounded-2xl transition-all hover:scale-105 active:scale-95">
              <RefreshCcw className="w-6 h-6" />
              Retry Quiz
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function ResultPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    }>
      <ResultsContent />
    </Suspense>
  )
}
