import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate, useBlocker } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import PersonCard from '@/components/PersonCard'
import VoteControls from '@/components/VoteControls'
import { createEngine, type Engine } from '@/engine/merge-sort'
import peopleData from '@/data/people.json'
import type { Person, Vote, CategoryName } from '@/types'

export default function Test() {
  const navigate = useNavigate()
  const engineRef = useRef<Engine | null>(null)
  const [isComplete, setIsComplete] = useState(false)

  // Initialize engine once
  if (!engineRef.current) {
    engineRef.current = createEngine(peopleData as Person[])
  }
  const engine = engineRef.current

  const [currentPair, setCurrentPair] = useState(() => engine.getNextPair())
  const [currentVotes, setCurrentVotes] = useState<Partial<Vote>>({})
  const [progress, setProgress] = useState(() => engine.getProgress())

  // Navigation guard: useBlocker for in-app navigation
  const blocker = useBlocker(
    useCallback(() => !isComplete, [isComplete])
  )

  // Navigation guard: beforeunload for tab close / hard reload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isComplete) {
        e.preventDefault()
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isComplete])

  const handleVote = useCallback((category: CategoryName, choice: 'left' | 'right') => {
    setCurrentVotes((prev) => ({ ...prev, [category]: choice }))
  }, [])

  const allVoted =
    currentVotes.beauty !== undefined &&
    currentVotes.attraction !== undefined &&
    currentVotes.romance !== undefined

  const handleNext = useCallback(() => {
    if (!allVoted) return

    engine.submitVote(currentVotes as Vote)
    setCurrentVotes({})

    const nextPair = engine.getNextPair()
    setCurrentPair(nextPair)
    setProgress(engine.getProgress())

    if (!nextPair) {
      const results = engine.getResults()
      setIsComplete(true)
      navigate('/results', { state: { results } })
    }
  }, [allVoted, currentVotes, engine, navigate])

  if (!currentPair) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Calculating results...</p>
      </div>
    )
  }

  const progressPercent =
    progress.total > 0
      ? Math.round((progress.completed / progress.total) * 100)
      : 0

  return (
    <div className="flex flex-col items-center min-h-screen px-4 py-8 gap-8">
      <div className="w-full max-w-2xl space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>
            Comparison {progress.completed + 1} of ~{progress.total}
          </span>
          <span>{Math.min(progressPercent, 100)}%</span>
        </div>
        <Progress value={Math.min(progressPercent, 100)} />
      </div>

      <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start justify-center">
        <PersonCard key={currentPair.left.id} person={currentPair.left} label="A" />
        <div className="hidden sm:flex items-center self-center text-2xl font-bold text-muted-foreground">
          vs
        </div>
        <div className="flex sm:hidden items-center text-xl font-bold text-muted-foreground">
          vs
        </div>
        <PersonCard key={currentPair.right.id} person={currentPair.right} label="B" />
      </div>

      <VoteControls
        leftLabel="A"
        rightLabel="B"
        currentVotes={currentVotes}
        onVote={handleVote}
      />

      <Button size="lg" disabled={!allVoted} onClick={handleNext}>
        Next &rarr;
      </Button>

      {blocker.state === 'blocked' && (
        <Dialog open onOpenChange={() => blocker.reset()}>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Leave the test?</DialogTitle>
              <DialogDescription>
                Your progress will be lost if you leave now. Are you sure you
                want to quit?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => blocker.reset()}>
                Stay
              </Button>
              <Button variant="destructive" onClick={() => blocker.proceed()}>
                Leave
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
