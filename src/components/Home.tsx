import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export default function Home() {
  const navigate = useNavigate()
  const [ageGateOpen, setAgeGateOpen] = useState(false)

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12">
      <div className="max-w-2xl text-center space-y-8">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          Sexuality Preference Test
        </h1>

        <p className="text-lg text-muted-foreground leading-relaxed">
          Discover your preferences through a series of side-by-side comparisons.
          For each pair, you will judge who you find more beautiful, more
          attractive, and more romantically appealing. The test uses a sorting
          algorithm to efficiently rank your preferences across three independent
          dimensions.
        </p>

        <p className="text-sm text-muted-foreground">
          This is a self-discovery tool for personal reflection. There are no
          right or wrong answers.
        </p>

        <Button
          size="lg"
          className="text-lg px-8 py-6"
          onClick={() => setAgeGateOpen(true)}
        >
          Start Test
        </Button>
      </div>

      <Dialog open={ageGateOpen} onOpenChange={setAgeGateOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Age Confirmation</DialogTitle>
            <DialogDescription>
              This test contains content related to sexuality and attraction and
              is intended for users aged 18 and older. Please confirm your age
              to continue.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAgeGateOpen(false)}>
              I'm under 18
            </Button>
            <Button onClick={() => navigate('/test')}>
              I'm 18 or older
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
