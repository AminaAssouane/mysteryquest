import { createInterface } from "node:readline";
import {
  createInitialGameState,
  executeCommand,
} from "./game.js";
import type { GameCommand, MysteryContent } from "./types.js";

type CliCommand = GameCommand | "quit";

export async function runCli(content: MysteryContent): Promise<void> {
  let state = createInitialGameState(content);
  const startingRoom = content.rooms.find(
    (room) => room.id === state.currentRoomId,
  );
  if (!startingRoom) {
    throw new Error(`Starting room "${state.currentRoomId}" could not be found.`);
  }

  const terminal = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log(content.title);
  console.log(`You begin in ${startingRoom.name}.`);
  for (const message of executeCommand(content, state, { type: "look" }).messages) {
    console.log(message);
  }

  terminal.setPrompt("> ");
  terminal.prompt();

  try {
    for await (const input of terminal) {
      const command = parseCommand(input, content);
      if (command === "quit") {
        console.log("Goodbye.");
        break;
      }
      if (!command) {
        console.log(
          "Invalid command. Try look, a direction, take <item>, examine <item or clue>, use <item> on <puzzle>, choose <choice>, inventory, or quit.",
        );
        terminal.prompt();
        continue;
      }

      const result = executeCommand(content, state, command);
      state = result.state;
      for (const message of result.messages) {
        console.log(message);
      }

      if (state.status === "completed") {
        if (!state.endingId) {
          throw new Error("Completed game state is missing an ending ID.");
        }

        const ending = content.endings.find(
          (candidate) => candidate.id === state.endingId,
        );
        if (!ending) {
          throw new Error(`Ending "${state.endingId}" could not be found.`);
        }

        console.log(`${ending.title}\n${ending.description}`);
        break;
      }

      terminal.prompt();
    }
  } finally {
    terminal.close();
  }
}

function parseCommand(input: string, content: MysteryContent): CliCommand | null {
  const [verb, ...arguments_] = input.trim().split(/\s+/);
  if (!verb) {
    return null;
  }

  const target = arguments_.join(" ");
  switch (verb.toLowerCase()) {
    case "look":
      return target ? null : { type: "look" };
    case "north":
      return target ? null : { type: "move", direction: "north" };
    case "south":
      return target ? null : { type: "move", direction: "south" };
    case "east":
      return target ? null : { type: "move", direction: "east" };
    case "west":
      return target ? null : { type: "move", direction: "west" };
    case "take": {
      if (!target) {
        return null;
      }

      const normalizedTarget = target.toLowerCase();
      const item = content.items.find(
        (candidate) =>
          candidate.id.toLowerCase() === normalizedTarget ||
          candidate.name.toLowerCase() === normalizedTarget,
      );
      return { type: "take", itemId: item?.id ?? target };
    }
    case "examine":
      return target ? { type: "examine", target } : null;
    case "use": {
      const match = target.match(/^(.+?)\s+on\s+(.+)$/i);
      const itemTarget = match?.[1]?.trim();
      const puzzleTarget = match?.[2]?.trim();
      if (!itemTarget || !puzzleTarget) {
        return null;
      }

      const normalizedItemTarget = itemTarget.toLowerCase();
      const item = content.items.find(
        (candidate) =>
          candidate.id.toLowerCase() === normalizedItemTarget ||
          candidate.name.toLowerCase() === normalizedItemTarget,
      );
      const normalizedPuzzleTarget = puzzleTarget.toLowerCase();
      const puzzle = content.puzzles.find(
        (candidate) =>
          candidate.id.toLowerCase() === normalizedPuzzleTarget ||
          candidate.description.toLowerCase() === normalizedPuzzleTarget,
      );
      return {
        type: "use",
        itemId: item?.id ?? itemTarget,
        puzzleId: puzzle?.id ?? puzzleTarget,
      };
    }
    case "choose": {
      if (!target) {
        return null;
      }

      const normalizedTarget = target.toLowerCase();
      const choice = content.choices.find(
        (candidate) =>
          candidate.id.toLowerCase() === normalizedTarget ||
          candidate.text.toLowerCase() === normalizedTarget,
      );
      return { type: "choose", choiceId: choice?.id ?? target };
    }
    case "inventory":
      return target ? null : { type: "inventory" };
    case "quit":
      return target ? null : "quit";
    default:
      return null;
  }
}
