import type { GameState, MysteryContent } from "./types.js";

export function createInitialGameState(content: MysteryContent): GameState {
  const startingRoomExists = content.rooms.some(
    (room) => room.id === content.startingRoomId,
  );

  if (!startingRoomExists) {
    throw new Error(
      `Starting room "${content.startingRoomId}" does not exist in mystery "${content.title}".`,
    );
  }

  return {
    currentRoomId: content.startingRoomId,
    inventoryItemIds: [],
    discoveredClueIds: [],
    solvedPuzzleIds: [],
    chosenChoiceIds: [],
    visitedRoomIds: [content.startingRoomId],
    storyFlags: [],
    status: "in-progress",
  };
}
