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

export function takeItem(
  content: MysteryContent,
  state: GameState,
  itemId: ItemId,
): GameCommandResult {
  if (state.status === "completed") {
    return {
      messages: ["The game is complete; you cannot take items."],
      state,
    };
  }

  const item = content.items.find((candidate) => candidate.id === itemId);
  if (!item) {
    return {
      messages: [`Item "${itemId}" does not exist.`],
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

  if (!currentRoom.itemIds.includes(itemId)) {
    return {
      messages: [`${item.name} is not in this room.`],
      state,
    };
  }

  if (state.inventoryItemIds.includes(itemId)) {
    return {
      messages: [`You already have ${item.name}.`],
      state,
    };
  }

  return {
    messages: [`You picked up ${item.name}.`],
    state: addItemToInventory(state, itemId),
  };
}

export function examineItem(
  content: MysteryContent,
  state: GameState,
  itemId: ItemId,
): GameCommandResult {
  if (state.status === "completed") {
    return {
      messages: ["The game is complete; you cannot examine items."],
      state,
    };
  }

  const item = content.items.find((candidate) => candidate.id === itemId);
  if (!item) {
    return {
      messages: [`Item "${itemId}" does not exist.`],
      state,
    };
  }

  return {
    messages: [`${item.name}: ${item.description}`],
    state,
  };
}
