import { Skeleton } from "@/components/ui/skeleton"
import { Loader2 } from "lucide-react"

export default function LoadingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 space-y-8 animate-in fade-in duration-500">
      <div className="relative">
        <div className="w-24 h-24 border-4 border-muted rounded-full" />
        <Loader2 className="w-24 h-24 text-primary animate-spin absolute inset-0" strokeWidth={1} />
      </div>
      
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold tracking-tight">Quizzy is thinking...</h2>
        <p className="text-muted-foreground animate-pulse">Generating your personalized learning experience</p>
      </div>

      <div className="w-full max-w-md space-y-4">
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </div>
    </div>
  )
}
