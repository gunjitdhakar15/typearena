// Elo-style rating for 1v1 races. Shared by the Worker and the UI.
export const START_RATING = 1000
export const K_FACTOR = 32

export const KEYS_WIN = 30
export const KEYS_LOSS = 10

export function expectedScore(myRating: number, opponentRating: number): number {
  return 1 / (1 + Math.pow(10, (opponentRating - myRating) / 400))
}

/** Positive delta for the winner (scoreA = 1), negative for the loser (scoreA = 0). */
export function ratingDelta(myRating: number, opponentRating: number, scoreA: number): number {
  return Math.round(K_FACTOR * (scoreA - expectedScore(myRating, opponentRating)))
}
