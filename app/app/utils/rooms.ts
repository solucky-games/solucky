/**
 * The roulette's rooms: the same table dressed as a casino somewhere else.
 * Each one's colours are main.css's `--casino-*` under `[data-room]`; its
 * floor, lights and props are the 3D scene's (roulette/Scene.client.vue).
 * The one in use is kept in the browser (`ROOM_KEY`).
 */
export const ROOMS = ['classic', 'vegas', 'macau', 'velvet'] as const;
export type Room = (typeof ROOMS)[number];
export const ROOM_KEY = 'solucky:roulette-room';
