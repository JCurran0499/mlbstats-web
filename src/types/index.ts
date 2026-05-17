export interface Team {
  team_id: number
  name: string
  abbreviation: string
  city: string
  league: 'AL' | 'NL'
  division: string
  venue_name: string | null
  active: boolean
  logo_url: string | null
}

export interface Player {
  player_id: number
  first_name: string
  last_name: string
  full_name: string | null
  nickname: string | null
  team_id: number | null
  primary_number: string | null
  birth_date: string | null
  primary_position: string | null
  bats: 'L' | 'R' | 'S' | null
  throws: 'L' | 'R' | null
  height_inches: number | null
  weight_lbs: number | null
  debut_date: string | null
  active: boolean
  headshot_url: string | null
}

export interface BattingStats {
  player_id: number
  season_year: number
  games_played: number
  at_bats: number
  hits: number
  home_runs: number
  rbi: number
  stolen_bases: number
  batting_avg: number
  on_base_pct: number
  slugging_pct: number
  ops: number
  woba: number | null
  wrc_plus: number | null
  babip: number | null
}

export interface PitchingStats {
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

export interface Standings {
  team_id: number
  season_year: number
  snapshot_date: string
  wins: number
  losses: number
  win_pct: number
  games_behind: number
  wildcard_games_behind: number | null
  division_rank: number
  league_rank: number
  streak_type: 'W' | 'L' | null
  streak_count: number | null
  run_differential: number
}

export interface Game {
  game_id: number
  season_year: number
  game_date: string
  game_type: string
  home_team_id: number
  away_team_id: number
  venue_name: string | null
  status: 'scheduled' | 'live' | 'final' | 'postponed'
  home_score: number | null
  away_score: number | null
  innings_played: number | null
}

export interface LiveGameState {
  game_id: number
  status: 'live' | 'final' | 'suspended'
  inning: number
  inning_half: 'top' | 'bottom'
  outs: number
  balls: number
  strikes: number
  home_score: number
  away_score: number
  current_batter_id: number
  current_pitcher_id: number
  runner_first: number | null
  runner_second: number | null
  runner_third: number | null
  last_play: string
  updated_at: string
}
