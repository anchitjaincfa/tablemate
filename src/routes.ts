export const routes = { home: "/", board: "/board", matches: "/matches", health: "/health" } as const;
export const realityLedger = { "/": "static shell + fixture projection", "/board": "fixture-backed board projection", "/matches": "fixture-backed match list", "/health": "build/runtime health placeholder" } as const;
