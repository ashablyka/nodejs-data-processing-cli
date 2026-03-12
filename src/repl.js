import {
  handleUpCommand,
  handleCdCommand,
  handleLsCommand,
} from "./navigation.js";
import { ERROR_MESSAGE } from "./constants.js";

const tryNavigate = async (dir, command, args) => {
  if (command === "up") return handleUpCommand(dir, args);
  if (command === "cd") return await handleCdCommand(dir, args);
};

const runCommand = async (dir, command, args) => {
  switch (command) {
    case "ls":
      await handleLsCommand(dir, args);
      break;
    default:
      throw new Error(ERROR_MESSAGE.INVALID_INPUT);
  }
};

export const handleCommand = async (dir, command, args) => {
  const newDir = await tryNavigate(dir, command, args);

  if (newDir) return newDir;

  await runCommand(dir, command, args);
};
