import { z } from "zod";

export const PlayerSchema = z.object({ id: z.string(), displayName: z.string().min(1), skill: z.number().int().min(0).max(10), availability: z.enum(["now", "later", "offline"]) });
export const MatchSchema = z.object({ id: z.string(), playerIds: z.array(z.string()).min(2), game: z.string().min(1), status: z.enum(["proposed", "confirmed", "cancelled"]), createdAt: z.string().datetime() });
export type Player = z.infer<typeof PlayerSchema>;
export type Match = z.infer<typeof MatchSchema>;
export const BoardEventSchema = z.discriminatedUnion("type", [z.object({ type: z.literal("player.registered"), player: PlayerSchema }), z.object({ type: z.literal("match.proposed"), match: MatchSchema }), z.object({ type: z.literal("match.confirmed"), matchId: z.string() }), z.object({ type: z.literal("match.cancelled"), matchId: z.string() })]);
export type BoardEvent = z.infer<typeof BoardEventSchema>;
export const ProjectionSchema = z.object({ players: z.array(PlayerSchema), matches: z.array(MatchSchema), lastEventId: z.string().nullable() });
export type Projection = z.infer<typeof ProjectionSchema>;
