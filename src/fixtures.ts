import type { BoardEvent } from "./contracts";

export const transitionFixture: BoardEvent[] = [
  { type: "player.registered", player: { id: "p-ada", displayName: "Ada", skill: 7, availability: "now" } },
  { type: "player.registered", player: { id: "p-grace", displayName: "Grace", skill: 7, availability: "now" } },
  { type: "match.proposed", match: { id: "m-1", playerIds: ["p-ada", "p-grace"], game: "Azul", status: "proposed", createdAt: "2026-09-18T12:00:00.000Z" } },
  { type: "match.confirmed", matchId: "m-1" },
];
