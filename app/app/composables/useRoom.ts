const room = ref<Room>('classic');
let loaded = false;

/** The roulette's room (utils/rooms.ts), kept in the browser. */
export function useRoom() {
  if (import.meta.client && !loaded) {
    loaded = true;
    try {
      const stored = localStorage.getItem(ROOM_KEY) as Room;
      if (ROOMS.includes(stored)) room.value = stored;
    } catch {
      // The classic room, for this visit.
    }
  }

  function set(next: Room) {
    room.value = next;
    try {
      localStorage.setItem(ROOM_KEY, next);
    } catch {
      // Applied for this visit only.
    }
  }

  return { room: readonly(room), set };
}
