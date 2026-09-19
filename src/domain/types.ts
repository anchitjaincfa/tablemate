import type { Player } from "../contracts";

export type Availability = "now" | "later" | "offline";
export type PlayerProfile = Player & {
  games?: readonly string[];
  minPartySize?: number;
  maxPartySize?: number;
  avoidPlayerIds?: readonly string[];
  preferredPlayerIds?: readonly string[];
};

export type SolverPolicy = {
  game: string;
  minPartySize: number;
  maxPartySize: number;
  maxSkillDelta: number;
  requireNow: boolean;
  allowLater: boolean;
  blockedPlayerIds: readonly string[];
};

export type SolverInput = {
  players: readonly PlayerProfile[];
  policy: SolverPolicy;
};

export type HardConstraintViolation =
  | "party_size"
  | "skill_delta"
  | "game_unavailable"
  | "player_unavailable"
  | "player_blocked"
  | "duplicate_player"
  | "self_avoidance";

export type Coalition = {
  playerIds: readonly string[];
  game: string;
  score: number;
  skillSpread: number;
  sharedGame: boolean;
};

export type MatchProposal = Coalition & {
  id: string;
  status: "proposed";
};

export type SolverResult = {
  proposals: readonly MatchProposal[];
  unmatchedPlayerIds: readonly string[];
  iterations: number;
  converged: boolean;
  diagnostics: readonly string[];
};

export type DomainState = {
  players: readonly PlayerProfile[];
  policy: SolverPolicy;
  proposals: readonly MatchProposal[];
  lastCommandId: string | null;
  revision: number;
};

export type DomainCommand =
  | { type: "player.register"; commandId: string; player: PlayerProfile }
  | { type: "policy.set"; commandId: string; policy: SolverPolicy }
  | { type: "solver.run"; commandId: string }
  | { type: "match.confirm"; commandId: string; matchId: string }
  | { type: "match.cancel"; commandId: string; matchId: string };

export type DomainEvent =
  | { type: "player.registered"; commandId: string; player: PlayerProfile }
  | { type: "policy.changed"; commandId: string; policy: SolverPolicy }
  | { type: "solver.completed"; commandId: string; result: SolverResult }
  | { type: "match.confirmed"; commandId: string; matchId: string }
  | { type: "match.cancelled"; commandId: string; matchId: string };

export const defaultSolverPolicy: SolverPolicy = {
  game: "Azul",
  minPartySize: 2,
  maxPartySize: 4,
  maxSkillDelta: 3,
  requireNow: true,
  allowLater: false,
  blockedPlayerIds: [],
};