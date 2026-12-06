"use client"

import { useState } from "react"

/**
 * Stand-in for a tRPC `useMutation`: same `{ mutate, isPending, error }` surface so the copied pages keep their JSX, but `fn` runs locally and synchronously
 * (it may throw an Error whose message is shown, like the server's validation messages). `isPending` is always false.
 */
export function useMockMutation<I, R>(fn: (input: I) => R, opts: { onSuccess?: (result: R) => void; onError?: (error: Error) => void } = {}) {
  const [error, setError] = useState<Error | null>(null)
  return {
    isPending: false,
    error,
    mutate(input: I) {
      try {
        const result = fn(input)
        setError(null)
        opts.onSuccess?.(result)
      } catch (e) {
        const err = e instanceof Error ? e : new Error(String(e))
        setError(err)
        opts.onError?.(err)
      }
    },
  }
}
