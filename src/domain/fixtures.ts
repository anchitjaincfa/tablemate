import type { PlayerProfile, SolverInput } from "./types";
import { defaultSolverPolicy } from "./types";

const player = (id: string, skill: number, games: string[] = ["Azul"]): PlayerProfile => ({ id, displayName: id.replace("p-", "").toUpperCase(), skill, availability: "now", games });

export const emptySolverFixture: SolverInput = { players: [], policy: { ...defaultSolverPolicy } };
export const sparseSolverFixture: SolverInput = {
  players: [player("p-ada", 7), { ...player("p-grace", 7), availability: "offline" }],
  policy: { ...defaultSolverPolicy },
};
export const denseSolverFixture: SolverInput = {
  players: [
    player("p-ada", 7), player("p-grace", 7), player("p-linus", 6), player("p-margaret", 8),
    player("p-don", 5), player("p-ken", 4), player("p-mira", 6), player("p-zoe", 7),
  ],
  policy: { ...defaultSolverPolicy, maxPartySize: 4 },
};

export const solverFixtures = { empty: emptySolverFixture, sparse: sparseSolverFixture, dense: denseSolverFixture } as const;