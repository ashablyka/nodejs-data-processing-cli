import readline from "node:readline";
import os from "node:os";

import { handleCommand } from "./repl.js";

import { argParser, getErrorMessage } from "./utils/index.js";
import { COMMAND } from "./commands/index.js";

let currentDir = os.homedir();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const showPrompt = () => {
  console.log(`\nYou are currently in: ${currentDir}`);
  rl.prompt();
};

const exitApp = () => {
  rl.close();
};

const registerEventHandlers = () => {
  rl.on("line", async (input) => {
    try {
      const trimmedInput = input.trim();

      if (!trimmedInput) {
        showPrompt();
        return;
      }

      const commandOptions = argParser(trimmedInput);

      if (commandOptions.command === COMMAND.EXIT) {
        exitApp();
        return;
      }

      const newCurrentDir = await handleCommand(currentDir, commandOptions);

      if (newCurrentDir) {
        currentDir = newCurrentDir;
      }

      showPrompt();
    } catch (err) {
      console.error(getErrorMessage(err));
      console.error(err.cause);
      showPrompt();
    }
  });

  rl.on("SIGINT", () => {
    exitApp();
  });

  rl.on("close", () => {
    console.log("\nThank you for using Data Processing CLI!\n");
  });
};

const startApp = () => {
  console.log("Welcome to Data Processing CLI!");
  registerEventHandlers();
  showPrompt();
};

startApp();
