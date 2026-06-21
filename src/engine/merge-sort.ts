import type { Person, Vote, ComparisonRequest, CategoryName } from '@/types'

type PairKey = string

function makePairKey(a: string, b: string): PairKey {
  return a < b ? `${a}|${b}` : `${b}|${a}`
}

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

/**
 * Represents the state of the interactive merge sort engine.
 *
 * The engine drives a bottom-up merge sort where the user acts as the comparator.
 * It uses the "beauty" category to determine merge order (which pairs are compared),
 * but collects votes for all 3 categories per pair. After all comparisons are done,
 * it replays the merge sort 3 times using each category's votes to produce
 * 3 independent rankings.
 */


interface MergeTask {
  left: number[]   // indices into the people array
  right: number[]  // indices into the people array
  leftPos: number
  rightPos: number
  merged: number[]
  outputStart: number // where in the array this merged result goes
}

export interface Engine {
  getNextPair(): ComparisonRequest | null
  submitVote(vote: Vote): void
  getResults(): { beauty: Person[]; attraction: Person[]; romance: Person[] }
  getProgress(): { completed: number; total: number }
}

export function createEngine(people: Person[]): Engine {
  const shuffled = shuffleArray(people)
  const n = shuffled.length

  // Estimate total comparisons: merge sort does ~n*log2(n) comparisons
  const totalEstimate = Math.ceil(n * Math.log2(n))

  // Vote storage: pairKey -> Vote
  const votes = new Map<PairKey, Vote>()

  // Track the normalized direction for each pair so we can interpret votes correctly
  // When we present a pair, left might be either person. We need to remember which was which.
  const pairPresentationOrder = new Map<PairKey, { leftId: string; rightId: string }>()

  let completed = 0

  // State machine for iterative bottom-up merge sort
  // We maintain the current array state and the merge task queue
  let currentArray: number[] = shuffled.map((_, i) => i) // indices
  let sublistSize = 1
  let mergeIndex = 0 // which pair of sublists we're merging
  let currentTask: MergeTask | null = null
  let pendingPair: ComparisonRequest | null = null
  let done = false
  let resultArray: number[] | null = null

  // All comparison pairs recorded in order, for replay
  const comparisonLog: Array<{ leftIdx: number; rightIdx: number; pairKey: PairKey }> = []

  function advanceMergeSort(): ComparisonRequest | null {
    while (true) {
      // If we have a current merge task, continue it
      if (currentTask) {
        const task = currentTask
        // Check if both sides still have elements
        if (task.leftPos < task.left.length && task.rightPos < task.right.length) {
          // Need a comparison
          const leftIdx = task.left[task.leftPos]
          const rightIdx = task.right[task.rightPos]
          const leftPerson = shuffled[leftIdx]
          const rightPerson = shuffled[rightIdx]
          const pairKey = makePairKey(leftPerson.id, rightPerson.id)

          // Check if we already have a vote for this pair
          if (votes.has(pairKey)) {
            // Use existing vote to decide
            const existingVote = votes.get(pairKey)!
            const presentation = pairPresentationOrder.get(pairKey)!
            // Determine which person was "left" in the original presentation
            const beautyChoice = existingVote.beauty
            let winnerIsLeft: boolean
            if (presentation.leftId === leftPerson.id) {
              winnerIsLeft = beautyChoice === 'left'
            } else {
              winnerIsLeft = beautyChoice === 'right'
            }

            if (winnerIsLeft) {
              task.merged.push(leftIdx)
              task.leftPos++
            } else {
              task.merged.push(rightIdx)
              task.rightPos++
            }
            continue
          }

          // Need user input
          const request: ComparisonRequest = {
            left: leftPerson,
            right: rightPerson,
          }
          pairPresentationOrder.set(pairKey, {
            leftId: leftPerson.id,
            rightId: rightPerson.id,
          })
          comparisonLog.push({ leftIdx, rightIdx, pairKey })
          pendingPair = request
          return request
        }

        // One side is exhausted, append the rest
        while (task.leftPos < task.left.length) {
          task.merged.push(task.left[task.leftPos])
          task.leftPos++
        }
        while (task.rightPos < task.right.length) {
          task.merged.push(task.right[task.rightPos])
          task.rightPos++
        }

        // Write merged result back into currentArray
        for (let i = 0; i < task.merged.length; i++) {
          currentArray[task.outputStart + i] = task.merged[i]
        }
        currentTask = null
        mergeIndex++
      }

      // Try to get next merge task at current sublist size
      const startLeft = mergeIndex * 2 * sublistSize
      if (startLeft < n) {
        const startRight = startLeft + sublistSize
        if (startRight < n) {
          const endRight = Math.min(startRight + sublistSize, n)
          const left = currentArray.slice(startLeft, startRight)
          const right = currentArray.slice(startRight, endRight)
          currentTask = {
            left,
            right,
            leftPos: 0,
            rightPos: 0,
            merged: [],
            outputStart: startLeft,
          }
          continue
        }
        // Only left sublist, no merge needed
        mergeIndex++
        continue
      }

      // All merges at this sublist size are done, go to next level
      sublistSize *= 2
      mergeIndex = 0
      if (sublistSize >= n) {
        // Merge sort complete
        done = true
        resultArray = currentArray
        return null
      }
    }
  }

  function replaySortForCategory(category: CategoryName): Person[] {
    // Re-run the entire merge sort from scratch using stored votes for the given category
    const arr = shuffled.map((_, i) => i)
    const len = arr.length

    let size = 1
    while (size < len) {
      for (let start = 0; start < len; start += 2 * size) {
        const mid = Math.min(start + size, len)
        const end = Math.min(start + 2 * size, len)
        const left = arr.slice(start, mid)
        const right = arr.slice(mid, end)
        const merged: number[] = []
        let li = 0
        let ri = 0

        while (li < left.length && ri < right.length) {
          const leftPerson = shuffled[left[li]]
          const rightPerson = shuffled[right[ri]]
          const pairKey = makePairKey(leftPerson.id, rightPerson.id)

          if (votes.has(pairKey)) {
            const vote = votes.get(pairKey)!
            const presentation = pairPresentationOrder.get(pairKey)!
            const choice = vote[category]
            let leftWins: boolean
            if (presentation.leftId === leftPerson.id) {
              leftWins = choice === 'left'
            } else {
              leftWins = choice === 'right'
            }

            if (leftWins) {
              merged.push(left[li])
              li++
            } else {
              merged.push(right[ri])
              ri++
            }
          } else {
            // No vote for this pair — this can happen because different category
            // orderings lead to different comparison pairs. Default: keep left first.
            merged.push(left[li])
            li++
          }
        }

        while (li < left.length) {
          merged.push(left[li])
          li++
        }
        while (ri < right.length) {
          merged.push(right[ri])
          ri++
        }

        for (let i = 0; i < merged.length; i++) {
          arr[start + i] = merged[i]
        }
      }
      size *= 2
    }

    // Return sorted from most preferred (winner) to least
    return arr.map((idx) => shuffled[idx])
  }

  return {
    getNextPair(): ComparisonRequest | null {
      if (done) return null
      if (pendingPair) return pendingPair
      return advanceMergeSort()
    },

    submitVote(vote: Vote): void {
      if (!pendingPair) return
      const left = pendingPair.left
      const right = pendingPair.right
      const pairKey = makePairKey(left.id, right.id)
      votes.set(pairKey, vote)
      completed++
      pendingPair = null

      // Continue the merge with the beauty vote to decide ordering
      const presentation = pairPresentationOrder.get(pairKey)!
      const task = currentTask!
      const leftPerson = shuffled[task.left[task.leftPos]]

      let leftWins: boolean
      if (presentation.leftId === leftPerson.id) {
        leftWins = vote.beauty === 'left'
      } else {
        leftWins = vote.beauty === 'right'
      }

      if (leftWins) {
        task.merged.push(task.left[task.leftPos])
        task.leftPos++
      } else {
        task.merged.push(task.right[task.rightPos])
        task.rightPos++
      }

      // Try to advance further (may produce next pair or finish)
      advanceMergeSort()
    },

    getResults(): { beauty: Person[]; attraction: Person[]; romance: Person[] } {
      if (!done) {
        // Return current state even if not done
        return {
          beauty: shuffled,
          attraction: shuffled,
          romance: shuffled,
        }
      }

      return {
        beauty: resultArray!.map((idx) => shuffled[idx]),
        attraction: replaySortForCategory('attraction'),
        romance: replaySortForCategory('romance'),
      }
    },

    getProgress(): { completed: number; total: number } {
      return { completed, total: totalEstimate }
    },
  }
}
