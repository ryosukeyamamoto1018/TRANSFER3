"use client"

import { cn } from "@/lib/utils"
import { CheckCircle2, Circle, ArrowRight } from "lucide-react"
import Link from "next/link"

export interface ProgressStep {
  id: string
  label: string
  completed: boolean
  active: boolean
  href?: string
}

interface ProgressSectionProps {
  title: string
  steps: ProgressStep[]
  allCompleted: boolean
}

export function ProgressSection({ title, steps, allCompleted }: ProgressSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted-foreground">{title}</h3>
        {allCompleted && (
          <span className="text-xs text-green-600 font-medium flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            完了
          </span>
        )}
      </div>
      <div className="space-y-2">
        {steps.map((step) => (
          <ProgressStepItem key={step.id} step={step} />
        ))}
      </div>
    </div>
  )
}

function ProgressStepItem({ step }: { step: ProgressStep }) {
  const content = (
    <div
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg border transition-colors",
        step.completed && "bg-muted/30 border-muted",
        step.active && "bg-primary/5 border-primary/30 hover:bg-primary/10",
        !step.completed && !step.active && "bg-muted/20 border-muted"
      )}
    >
      {step.completed ? (
        <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
      ) : (
        <Circle
          className={cn(
            "h-5 w-5 shrink-0",
            step.active ? "text-primary" : "text-muted-foreground"
          )}
        />
      )}
      <span
        className={cn(
          "flex-1 text-sm",
          step.completed && "text-muted-foreground line-through",
          step.active && "font-medium text-foreground"
        )}
      >
        {step.label}
      </span>
      {step.active && step.href && (
        <ArrowRight className="h-4 w-4 text-primary shrink-0" />
      )}
    </div>
  )

  if (step.active && step.href) {
    return (
      <Link href={step.href} className="block">
        {content}
      </Link>
    )
  }

  return content
}
