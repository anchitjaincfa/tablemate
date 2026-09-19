import { solveCoalitions } from "./solver";
import type { DomainCommand, DomainEvent, DomainState } from "./types";

export function reduceDomain(state: DomainState, event: DomainEvent): DomainState {
  const base = { ...state, lastCommandId: event.commandId, revision: state.revision + 1 };
  switch (event.type) {
    case "player.registered":
      return { ...base, players: [...state.players.filter((p) => p.id !== event.player.id), event.player] };
    case "policy.changed": return { ...base, policy: event.policy };
    case "solver.completed": return { ...base, proposals: event.result.proposals };
    case "match.confirmed": return { ...base, proposals: state.proposals.map((match) => match.id === event.matchId ? { ...match, status: "proposed" as const } : match) };
    case "match.cancelled": return { ...base, proposals: state.proposals.filter((match) => match.id !== event.matchId) };
  }
}

export function executeCommand(state: DomainState, command: DomainCommand): DomainEvent {
  switch (command.type) {
    case "player.register": return { type: "player.registered", commandId: command.commandId, player: command.player };
    case "policy.set": return { type: "policy.changed", commandId: command.commandId, policy: command.policy };
    case "solver.run": return { type: "solver.completed", commandId: command.commandId, result: solveCoalitions({ players: state.players, policy: state.policy }) };
    case "match.confirm": return { type: "match.confirmed", commandId: command.commandId, matchId: command.matchId };
    case "match.cancel": return { type: "match.cancelled", commandId: command.commandId, matchId: command.matchId };
  }
}

export const initialDomainState = (policy: DomainState["policy"]): DomainState => ({ players: [], policy, proposals: [], lastCommandId: null, revision: 0 });