import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Person } from '@/types'

interface PersonCardProps {
  person: Person
  label: string
}

export default function PersonCard({ person, label }: PersonCardProps) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <Card className="w-full max-w-[280px]">
      <CardContent className="flex flex-col items-center gap-3 p-4">
        <Badge variant="outline" className="self-start">
          {label}
        </Badge>

        <div className="w-full aspect-[3/4] rounded-md bg-muted flex items-center justify-center overflow-hidden">
          {imgFailed ? (
            <div className="flex flex-col items-center justify-center text-muted-foreground text-sm gap-1 w-full h-full">
              <span className="text-3xl">&#128100;</span>
              <span>{person.name}</span>
            </div>
          ) : (
            <img
              key={person.id}
              src={person.imageUrl}
              alt={person.name}
              className="w-full h-full object-cover"
              onError={() => setImgFailed(true)}
            />
          )}
        </div>

        <div className="text-center space-y-1">
          <h3 className="font-semibold text-base">{person.name}</h3>
          <p className="text-sm text-muted-foreground capitalize">
            {person.gender} ({person.sex}) &middot; Age {person.age} &middot; {person.description}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
