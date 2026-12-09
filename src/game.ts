import type { GameState, ItemId, MysteryContent, RoomId } from "./types.js";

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

export function moveToRoom(state: GameState, targetRoomId: RoomId): GameState {
  const visitedRoomIds = state.visitedRoomIds.includes(targetRoomId)
    ? state.visitedRoomIds
    : [...state.visitedRoomIds, targetRoomId];

  return {
    ...state,
    currentRoomId: targetRoomId,
    visitedRoomIds,
  };
}

export function addItemToInventory(
  state: GameState,
  itemId: ItemId,
): GameState {
  const inventoryItemIds = state.inventoryItemIds.includes(itemId)
    ? state.inventoryItemIds
    : [...state.inventoryItemIds, itemId];

  return {
    ...state,
    inventoryItemIds,
  };
}
