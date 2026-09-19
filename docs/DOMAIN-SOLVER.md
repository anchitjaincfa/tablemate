# Tier A domain solver

The `src/domain` package is a deterministic boundary between commands and the UI projection. It has no network, clock, random number, persistence, or framework dependency.

## Contract

`executeCommand` turns a `DomainCommand` into one `DomainEvent`; `reduceDomain` applies that event to an immutable `DomainState`. `solveCoalitions` evaluates eligible combinations, rejects hard-constraint violations, runs a bounded fixed-point score pass, then greedily selects a canonical non-overlapping set with lexical tie-breaks.

Hard constraints are party size, skill spread, game availability, player availability, blocked IDs, duplicate IDs, and explicit avoid relationships. Every result contains diagnostics, unmatched players, iteration count, and a convergence flag.

## Determinism and invariants

Player and coalition IDs are sorted before scoring and proposal IDs are derived from those IDs. Equal scores therefore resolve identically across browsers and runs. `assertDomainInvariants` checks unique player IDs, non-overlapping proposals, canonical order, and party-size bounds.

`fixtures.ts` provides dense, sparse, and empty inputs. `solver.test.ts` exposes `runSolverContractTests()` for a test runner or smoke check; it deliberately has no runtime dependency on a test framework.