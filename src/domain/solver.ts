import type { Coalition, HardConstraintViolation, MatchProposal, PlayerProfile, SolverInput, SolverPolicy, SolverResult } from "./types";

const round = (value: number): number => Math.round(value * 1000) / 1000;
const uniqueSorted = (ids: readonly string[]): string[] => [...new Set(ids)].sort();

function availabilityAllowed(player: PlayerProfile, policy: SolverPolicy): boolean {
  if (player.availability === "offline") return false;
  if (policy.requireNow && player.availability !== "now") return policy.allowLater && player.availability === "later";
  return policy.allowLater || player.availability === "now";
}

export function validateCoalition(
  players: readonly PlayerProfile[],
  ids: readonly string[],
  policy: SolverPolicy,
): readonly HardConstraintViolation[] {
  const violations: HardConstraintViolation[] = [];
  const sorted = uniqueSorted(ids);
  if (sorted.length < policy.minPartySize || sorted.length > policy.maxPartySize) violations.push("party_size");
  if (sorted.length !== ids.length) violations.push("duplicate_player");
  const byId = new Map(players.map((player) => [player.id, player]));
  const selected = sorted.map((id) => byId.get(id));
  if (selected.some((player) => !player)) return [...violations, "player_unavailable"];
  const known = selected as PlayerProfile[];
  if (known.some((player) => policy.blockedPlayerIds.includes(player.id))) violations.push("player_blocked");
  if (known.some((player) => !availabilityAllowed(player, policy))) violations.push("player_unavailable");
  const game = policy.game.toLowerCase();
  if (known.some((player) => player.games && !player.games.some((value) => value.toLowerCase() === game))) violations.push("game_unavailable");
  if (known.some((player) => (player.avoidPlayerIds ?? []).some((other) => sorted.includes(other)))) violations.push("self_avoidance");
  const skills = known.map((player) => player.skill);
  if (skills.length && Math.max(...skills) - Math.min(...skills) > policy.maxSkillDelta) violations.push("skill_delta");
  return [...new Set(violations)];
}

export function scoreCoalition(players: readonly PlayerProfile[], ids: readonly string[], policy: SolverPolicy): Coalition | null {
  if (validateCoalition(players, ids, policy).length) return null;
  const byId = new Map(players.map((player) => [player.id, player]));
  const selected = uniqueSorted(ids).map((id) => byId.get(id)!).filter(Boolean);
  const skills = selected.map((player) => player.skill);
  const spread = Math.max(...skills) - Math.min(...skills);
  const mean = skills.reduce((sum, skill) => sum + skill, 0) / skills.length;
  const balance = 1 - spread / Math.max(1, policy.maxSkillDelta + 1);
  const meanFit = 1 - Math.abs(mean - 5) / 5;
  const pairPreference = selected.reduce((sum, player) => sum + (player.preferredPlayerIds ?? []).filter((id) => ids.includes(id)).length, 0);
  const score = round(Math.max(0, balance * 0.65 + meanFit * 0.2 + (pairPreference / Math.max(1, ids.length * ids.length)) * 0.15));
  return { playerIds: uniqueSorted(ids), game: policy.game, score, skillSpread: spread, sharedGame: true };
}

function combinations<T>(items: readonly T[], size: number, start = 0, picked: T[] = [], output: T[][] = []): T[][] {
  if (picked.length === size) { output.push([...picked]); return output; }
  for (let index = start; index <= items.length - (size - picked.length); index += 1) {
    picked.push(items[index]); combinations(items, size, index + 1, picked, output); picked.pop();
  }
  return output;
}

function compareCoalitions(left: Coalition, right: Coalition): number {
  if (right.score !== left.score) return right.score - left.score;
  if (left.playerIds.length !== right.playerIds.length) return right.playerIds.length - left.playerIds.length;
  return left.playerIds.join("\u0000").localeCompare(right.playerIds.join("\u0000"));
}

export function solveCoalitions(input: SolverInput): SolverResult {
  const players = [...input.players].sort((a, b) => a.id.localeCompare(b.id));
  const eligible = players.filter((player) => availabilityAllowed(player, input.policy) && !input.policy.blockedPlayerIds.includes(player.id));
  const candidates = Array.from({ length: input.policy.maxPartySize - input.policy.minPartySize + 1 }, (_, offset) => input.policy.minPartySize + offset)
    .flatMap((size) => combinations(eligible, size))
    .map((group) => scoreCoalition(players, group.map((player) => player.id), input.policy))
    .filter((value): value is Coalition => value !== null);

  // Fixed point: the score adjustment rewards candidates that remain mutually compatible
  // with the best available option for each member. No external state or clock is consulted.
  let scored = candidates;
  let iterations = 0;
  let converged = false;
  for (; iterations < 8; iterations += 1) {
    const bestByPlayer = new Map<string, number>();
    for (const candidate of scored) for (const id of candidate.playerIds) bestByPlayer.set(id, Math.max(bestByPlayer.get(id) ?? 0, candidate.score));
    const next = scored.map((candidate) => ({ ...candidate, score: round(candidate.score * 0.8 + candidate.playerIds.reduce((sum, id) => sum + (bestByPlayer.get(id) ?? 0), 0) / candidate.playerIds.length * 0.2) }));
    const delta = next.reduce((max, candidate, index) => Math.max(max, Math.abs(candidate.score - scored[index].score)), 0);
    scored = next;
    if (delta < 0.001) { converged = true; iterations += 1; break; }
  }

  const chosen: Coalition[] = [];
  const used = new Set<string>();
  for (const candidate of [...scored].sort(compareCoalitions)) {
    if (candidate.playerIds.some((id) => used.has(id))) continue;
    chosen.push(candidate);
    candidate.playerIds.forEach((id) => used.add(id));
  }
  const proposals: MatchProposal[] = chosen.map((candidate) => ({ ...candidate, id: `match-${candidate.playerIds.join("-")}`, status: "proposed" }));
  return {
    proposals,
    unmatchedPlayerIds: eligible.filter((player) => !used.has(player.id)).map((player) => player.id),
    iterations,
    converged,
    diagnostics: [
      `eligible=${eligible.length}`,
      `candidates=${candidates.length}`,
      `selected=${proposals.length}`,
      ...players.filter((player) => !eligible.includes(player)).map((player) => `excluded:${player.id}`),
    ],
  };
}

export const solve = solveCoalitions;
export const checkHardConstraints = validateCoalition;
export const coalitionScore = scoreCoalition;