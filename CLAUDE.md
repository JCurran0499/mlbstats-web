# mlbstats-web — Frontend Guide

This is the frontend repository for the MLBStats platform. It consumes the REST API defined in `mlbstats-data` and renders MLB data for end users. The backend has no knowledge of this repo — all coupling is through the API contract.

## Role

Display live and historical MLB data: standings, player and team stats, live game state, schedules, and play-by-play. All data flows through the `mlbstats-data` REST API. There is no direct database access from the frontend.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React + Vite (TypeScript) |
| Language | TypeScript throughout |
| Deployment | S3 + CloudFront (static SPA) |
| Auth | None — fully public, read-only |
| Styling | Not yet decided |

**Migration path**: S3 + CloudFront is the initial target. The plan is to eventually migrate to AWS Amplify or Vercel for managed CI/CD and potential SSR support. Keep the app framework-agnostic where possible to make this migration easier (avoid tight coupling to Vite-only APIs).

---

## API

The backend exposes an HTTP API Gateway (FastAPI on Lambda). The base URL is environment-configured — never hardcode it.

```
VITE_API_BASE_URL=<api-gateway-url>
```

All API calls should read from this env var. There is no API versioning — paths are flat (e.g., `/teams`, `/players/{id}/info`).

### Endpoints (current)

| Method | Path | Returns |
|---|---|---|
| GET | `/health` | `{ status: "ok" }` |
| GET | `/teams` | `{ teams: Team[] }` |
| GET | `/players/{player_id}/info` | Player detail object |

More endpoints will be added as the backend grows. Check `mlbstats-data/lambdas/api/main.py` for the current surface.

### Key entity shapes

These reflect the Neon schema. Field names match the API response keys (snake_case).

**Team**
```ts
{
  team_id: number
  name: string
  abbreviation: string       // 3-char, e.g. "NYY"
  city: string
  league: string             // "AL" | "NL"
  division: string           // "AL East", etc.
  venue_name: string | null
  active: boolean
  logo_url: string | null    // CloudFront URL — use directly
}
```

**Player**
```ts
{
  player_id: number
  first_name: string
  last_name: string
  full_name: string | null
  nickname: string | null
  team_id: number | null
  primary_number: string | null
  birth_date: string | null   // ISO date
  primary_position: string | null  // e.g. "SP", "CF", "1B"
  bats: string | null         // "L" | "R" | "S"
  throws: string | null       // "L" | "R"
  height_inches: number | null
  weight_lbs: number | null
  debut_date: string | null
  active: boolean
  headshot_url: string | null // CloudFront URL — use directly
}
```

**BattingStats** (key fields)
```ts
{
  player_id: number
  season_year: number
  games_played: number
  at_bats: number
  hits: number
  home_runs: number
  rbi: number
  stolen_bases: number
  batting_avg: number   // e.g. 0.285
  on_base_pct: number
  slugging_pct: number
  ops: number
  woba: number | null
  wrc_plus: number | null
  babip: number | null
}
```

**PitchingStats** (key fields)
```ts
{
  player_id: number
  season_year: number
  games_pitched: number
  games_started: number
  wins: number
  losses: number
  saves: number
  innings_pitched: number
  era: number
  whip: number
  strikeouts: number
  k_per_9: number
  bb_per_9: number
  fip: number | null
  war: number | null
}
```

**Standings** (key fields)
```ts
{
  team_id: number
  season_year: number
  snapshot_date: string  // ISO date of the snapshot
  wins: number
  losses: number
  win_pct: number
  games_behind: number
  wildcard_games_behind: number | null
  division_rank: number
  league_rank: number
  streak_type: string | null   // "W" | "L"
  streak_count: number | null
  run_differential: number
}
```

**Game**
```ts
{
  game_id: number
  season_year: number
  game_date: string      // ISO date
  game_type: string      // "R" regular, "P" postseason, "S" spring, etc.
  home_team_id: number
  away_team_id: number
  venue_name: string | null
  status: string         // "scheduled" | "live" | "final" | "postponed"
  home_score: number | null
  away_score: number | null
  innings_played: number | null
}
```

---

## Live Game Data

Live game state is polled from the API — there are no WebSockets or SSE. Polling interval: **every 15 seconds** during active games.

The API endpoint (to be built on the backend) will return the current state for a game in progress:

```ts
// LiveGameState — sourced from DynamoDB, reflects ~15s lag
{
  game_id: number
  status: "live" | "final" | "suspended"
  inning: number
  inning_half: "top" | "bottom"
  outs: number          // 0–3
  balls: number         // 0–3
  strikes: number       // 0–2
  home_score: number
  away_score: number
  current_batter_id: number
  current_pitcher_id: number
  runner_first: number | null   // player_id or null
  runner_second: number | null
  runner_third: number | null
  last_play: string             // human-readable description
  updated_at: string            // ISO 8601 UTC
}
```

Only poll when the user is on a live game view and the game status is `"live"`. Stop polling once status transitions to `"final"`.

---

## Images

Player headshots and team logos are served via CloudFront. The URLs are returned by the API in `headshot_url` / `logo_url` fields.

- **Always use these URLs directly** — do not construct image paths manually or call MLB endpoints.
- URLs may be `null` if the ingestion pipeline hasn't fetched the image yet. Render a placeholder in that case.
- Images are stable once written; safe to cache aggressively.

---

## Pages

All four views are in scope:

| Page | Description |
|---|---|
| **Live game tracker** | Real-time score, inning, count, baserunners, current batter/pitcher, last play. Polls every 15s while the game is live. |
| **Standings** | Division and league standings table. Daily data — no polling needed. |
| **Player profiles + leaderboards** | Sortable season leaderboards (batting avg, HR, ERA, K, etc.) and individual player pages with bio, season stats, game log. |
| **Team pages + schedule** | Per-team roster, season stats summary, and day-by-day schedule with scores for past games and upcoming games. |

---

## Development Approach

- Solo project — prefer simple, readable code over clever abstractions.
- No backend access beyond the REST API — if data isn't exposed there, it isn't available.
- The live game tracker is the key differentiator feature; prioritize it over historical data views.
- Statistical anomaly detection output will eventually appear in the live game view (e.g., "Rare event detected") — leave room for a notification/alert element.

---

## Out of Scope

- User authentication or accounts
- Betting lines, odds, or gambling-related data — never display or reference
- Direct calls to the MLB Stats API, pybaseball, or the Neon/DynamoDB databases
- Pre-2000 historical data
