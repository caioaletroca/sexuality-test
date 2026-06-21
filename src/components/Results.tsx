import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Person } from '@/types'

type ResultsState = {
  results: {
    beauty: Person[]
    attraction: Person[]
    romance: Person[]
  }
}

function formatGender(person: Person): string {
  const genderLabel =
    person.gender.charAt(0).toUpperCase() + person.gender.slice(1)
  const sexLabel = person.sex.charAt(0).toUpperCase() + person.sex.slice(1)
  return `${genderLabel} (${sexLabel})`
}

function RankingTable({ people }: { people: Person[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Gender</TableHead>
          <TableHead className="w-16 text-right">Age</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {people.map((person, index) => (
          <TableRow key={person.id}>
            <TableCell className="font-medium">{index + 1}</TableCell>
            <TableCell>{person.name}</TableCell>
            <TableCell className="text-muted-foreground">
              {formatGender(person)}
            </TableCell>
            <TableCell className="text-right">{person.age}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export default function Results() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as ResultsState | null

  useEffect(() => {
    if (!state?.results) {
      navigate('/', { replace: true })
    }
  }, [state, navigate])

  if (!state?.results) {
    return null
  }

  const { beauty, attraction, romance } = state.results

  return (
    <div className="flex flex-col items-center min-h-screen px-4 py-12 gap-10">
      <div className="max-w-4xl w-full space-y-4 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Your Results
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          Here are your rankings across three dimensions. There are no right or
          wrong results — use these to reflect on your own preferences.
        </p>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Beauty</CardTitle>
          </CardHeader>
          <CardContent>
            <RankingTable people={beauty} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sexual Attraction</CardTitle>
          </CardHeader>
          <CardContent>
            <RankingTable people={attraction} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Romance</CardTitle>
          </CardHeader>
          <CardContent>
            <RankingTable people={romance} />
          </CardContent>
        </Card>
      </div>

      <Button
        size="lg"
        variant="outline"
        className="text-lg px-8 py-6"
        onClick={() => navigate('/')}
      >
        Take Test Again
      </Button>
    </div>
  )
}
