export const capabilityMatrix = {
  guest: ["view_board", "preview_match"],
  member: ["view_board", "preview_match", "register_player", "propose_match"],
  moderator: ["view_board", "preview_match", "register_player", "propose_match", "confirm_match", "cancel_match"],
} as const;

export type Role = keyof typeof capabilityMatrix;
export type Capability = (typeof capabilityMatrix)[Role][number];
export const can = (role: Role, capability: Capability) => capabilityMatrix[role].includes(capability as never);
