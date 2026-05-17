const BASE_URL = import.meta.env.VITE_API_BASE_URL as string

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`)
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`)
  return res.json() as Promise<T>
}

export const api = {
  health: () => get<{ status: string }>('/health'),
  teams: () => get<{ teams: import('../types').Team[] }>('/teams'),
  playerInfo: (playerId: number) =>
    get<import('../types').Player>(`/players/${playerId}/info`),
}
