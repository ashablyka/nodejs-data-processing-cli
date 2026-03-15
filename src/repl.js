import { COMMAND, commandHandlers } from "./commands/index.js";
import { handleUpCommand, handleCdCommand } from "./navigation.js";

const tryNavigate = async (dir, commandOptions) => {
  if (commandOptions.command === COMMAND.UP) return handleUpCommand(dir);

  if (commandOptions.command === COMMAND.CD)
    return await handleCdCommand(dir, commandOptions);
};

export const handleCommand = async (dir, commandOptions) => {
  const newDir = await tryNavigate(dir, commandOptions);
  if (newDir) return newDir;

  const handler = commandHandlers[commandOptions.command];
  await handler(dir, commandOptions);
};
