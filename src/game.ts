import type {
  Direction,
  GameCommandResult,
  GameState,
  ItemId,
  MysteryContent,
  RoomId,
} from "./types.js";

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

export function removeItemFromInventory(
  state: GameState,
  itemId: ItemId,
): GameState {
  const inventoryItemIds = state.inventoryItemIds.includes(itemId)
    ? state.inventoryItemIds.filter((inventoryItemId) => inventoryItemId !== itemId)
    : state.inventoryItemIds;

  return {
    ...state,
    inventoryItemIds,
  };
}

export function movePlayer(
  content: MysteryContent,
  state: GameState,
  direction: Direction,
): GameCommandResult {
  if (state.status === "completed") {
    return {
      messages: ["The game is complete; you cannot move."],
      state,
    };
  }

  const currentRoom = content.rooms.find(
    (room) => room.id === state.currentRoomId,
  );
  if (!currentRoom) {
    return {
      messages: [`Current room "${state.currentRoomId}" could not be found.`],
      state,
    };
  }

  const destinationRoomId = currentRoom.exits[direction];
  if (!destinationRoomId) {
    return {
      messages: [`There is no exit to the ${direction}.`],
      state,
    };
  }

  return {
    messages: [`You move ${direction}.`],
    state: moveToRoom(state, destinationRoomId),
  };
}
