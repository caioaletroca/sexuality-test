export type Person = {
  id: string
  name: string
  sex: "male" | "female"
  gender: string
  age: number
  imageUrl: string
  description: string
}

export type Vote = {
  beauty: 'left' | 'right'
  attraction: 'left' | 'right'
  romance: 'left' | 'right'
}

export type ComparisonRequest = {
  left: Person
  right: Person
}

export type CategoryName = 'beauty' | 'attraction' | 'romance'
