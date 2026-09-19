export * from "./types";
export * from "./solver";
export * from "./commands";
export * from "./fixtures";

export function assertDomainInvariants(state: import("./types").DomainState): void {
  const playerIds = state.players.map((player) => player.id);
  if (new Set(playerIds).size !== playerIds.length) throw new Error("duplicate player ids");
  const matchPlayers = state.proposals.flatMap((match) => match.playerIds);
  if (new Set(matchPlayers).size !== matchPlayers.length) throw new Error("player appears in multiple proposals");
  for (const match of state.proposals) {
    if (match.playerIds.length < state.policy.minPartySize || match.playerIds.length > state.policy.maxPartySize) throw new Error("proposal violates party size");
    if (match.playerIds.join("\u0000") !== [...match.playerIds].sort().join("\u0000")) throw new Error("proposal ids are not canonical");
  }
}