import { denseSolverFixture, emptySolverFixture, sparseSolverFixture } from "./fixtures";
import { solveCoalitions } from "./solver";

export function runSolverContractTests(): true {
  const empty = solveCoalitions(emptySolverFixture);
  if (empty.proposals.length !== 0 || empty.unmatchedPlayerIds.length !== 0 || !empty.converged) throw new Error("empty fixture contract failed");
  const sparse = solveCoalitions(sparseSolverFixture);
  if (sparse.proposals.length !== 0 || sparse.unmatchedPlayerIds.length !== 1) throw new Error("sparse fixture contract failed");
  const dense = solveCoalitions(denseSolverFixture);
  if (dense.proposals.length < 1) throw new Error("dense fixture should produce a proposal");
  const ids = dense.proposals.flatMap((match) => match.playerIds);
  if (new Set(ids).size !== ids.length) throw new Error("solver selected a player twice");
  return true;
}