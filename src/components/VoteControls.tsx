import { Button } from '@/components/ui/button'
import type { CategoryName, Vote } from '@/types'

interface VoteControlsProps {
  leftLabel: string
  rightLabel: string
  currentVotes: Partial<Vote>
  onVote: (category: CategoryName, choice: 'left' | 'right') => void
}

const categories: { key: CategoryName; label: string; description: string }[] = [
  { key: 'beauty', label: 'Beauty', description: 'Who is more aesthetically beautiful?' },
  { key: 'attraction', label: 'Attraction', description: 'Who are you more physically attracted to?' },
  { key: 'romance', label: 'Romance', description: 'Who would you rather be in a relationship with?' },
]

export default function VoteControls({
  leftLabel,
  rightLabel,
  currentVotes,
  onVote,
}: VoteControlsProps) {
  return (
    <div className="w-full max-w-md space-y-4">
      {categories.map(({ key, label, description }) => (
        <div key={key} className="space-y-1">
          <div className="text-center">
            <span className="text-sm font-medium">{label}</span>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
          <div className="flex gap-2 justify-center">
            <Button
              variant={currentVotes[key] === 'left' ? 'default' : 'outline'}
              size="sm"
              className="min-w-[120px]"
              onClick={() => onVote(key, 'left')}
            >
              {leftLabel}
            </Button>
            <Button
              variant={currentVotes[key] === 'right' ? 'default' : 'outline'}
              size="sm"
              className="min-w-[120px]"
              onClick={() => onVote(key, 'right')}
            >
              {rightLabel}
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
