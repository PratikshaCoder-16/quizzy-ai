"use client"

import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { QuizQuestion } from "@/components/QuizQuestion"
import { ArrowLeft, ArrowRight, BookOpen, Home } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, useMemo, Suspense } from "react"

function QuizContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Parse data from URL
  const questions = useMemo(() => {
    const dataRaw = searchParams.get("data")
    if (!dataRaw) return []
    try {
      return JSON.parse(decodeURIComponent(dataRaw))
    } catch (e) {
      console.error("Failed to parse quiz data", e)
      return []
    }
  }, [searchParams])

  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>(
    new Array(questions.length).fill(null)
  )

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold mb-4">No Quiz Data Found</h2>
        <p className="opacity-70 mb-8 text-lg">We couldn't find any questions. Let's try generating them again.</p>
        <Link href="/">
          <Button className="rounded-full px-8 h-12 text-lg shadow-md gap-2">
            <Home className="w-5 h-5" />
            Go Back Home
          </Button>
        </Link>
      </div>
    )
  }

  const currentQuestion = questions[activeIndex]
  const progress = ((activeIndex + 1) / questions.length) * 100
  const isLastQuestion = activeIndex === questions.length - 1

  const handleNext = () => {
    if (isLastQuestion) {
      // Calculate and redirect to results
      const answersParam = encodeURIComponent(JSON.stringify(selectedAnswers))
      const dataParam = searchParams.get("data")
      router.push(`/results?data=${dataParam}&answers=${answersParam}`)
    } else {
      setActiveIndex(activeIndex + 1)
    }
  }

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveIndex(activeIndex - 1)
    } else {
      router.back()
    }
  }

  const handleSelect = (index: number) => {
    const newAnswers = [...selectedAnswers]
    newAnswers[activeIndex] = index
    setSelectedAnswers(newAnswers)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Header */}
      <header className="px-6 py-6 border-b bg-card">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4 md:gap-8">
          <Link href="/">
            <Button variant="outline" size="icon" className="w-10 h-10 border-2 rounded-full flex-shrink-0">
              <Home className="w-5 h-5" />
            </Button>
          </Link>
          
          <div className="flex-1">
            <div className="flex justify-between text-sm font-medium mb-2 uppercase tracking-wide opacity-70">
              <span>Question {activeIndex + 1} of {questions.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
          
          <Link href={`/flashcard?data=${searchParams.get("data")}`}>
            <Button variant="outline" size="sm" className="gap-2 border-2 rounded-full px-4 flex-shrink-0 hidden sm:flex">
              <BookOpen className="w-4 h-4" />
              Switch Flash
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <QuizQuestion
          question={currentQuestion.question}
          options={currentQuestion.options}
          selectedIndex={selectedAnswers[activeIndex]}
          onSelectIndex={handleSelect}
        />
      </main>

      {/* Bottom Nav */}
      <footer className="p-6 border-t bg-card">
        <div className="max-w-4xl mx-auto flex justify-between gap-4">
          <Button 
            variant="outline" 
            className="gap-2 px-8 border-2 h-12 font-medium" 
            onClick={handlePrev}
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>
          
          <Button 
            className="gap-2 px-8 h-12 font-medium shadow-md transition-all active:scale-95"
            onClick={handleNext}
            disabled={selectedAnswers[activeIndex] === null}
          >
            {isLastQuestion ? "Finish Quiz" : "Next"}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </footer>
    </div>
  )
}

export default function QuizPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    }>
      <QuizContent />
    </Suspense>
  )
}
