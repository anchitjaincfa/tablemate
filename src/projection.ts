import type { BoardEvent, Projection } from "./contracts";

export const emptyProjection = (): Projection => ({ players: [], matches: [], lastEventId: null });

export function applyEvent(state: Projection, event: BoardEvent, eventId: string): Projection {
  const next: Projection = { ...state, players: [...state.players], matches: [...state.matches], lastEventId: eventId };
  switch (event.type) {
    case "player.registered": next.players.push(event.player); break;
    case "match.proposed": next.matches.push(event.match); break;
    case "match.confirmed": next.matches = next.matches.map((m) => m.id === event.matchId ? { ...m, status: "confirmed" } : m); break;
    case "match.cancelled": next.matches = next.matches.map((m) => m.id === event.matchId ? { ...m, status: "cancelled" } : m); break;
  }
  return next;
}
