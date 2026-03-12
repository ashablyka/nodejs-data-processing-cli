import readline from "node:readline";
import os from "node:os";

import { handleCommand } from "./repl.js";

import { argParser } from "./utils/argParser.js";
import { assertArgsCount } from "./utils/assertArgsCount.js";
import { getErrorMessage } from "./utils/getErrorMessage.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

let currentDir = os.homedir();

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

      const [command, args] = argParser(trimmedInput);

      if (command === ".exit") {
        assertArgsCount(args, 0);
        exitApp();
        return;
      }

      const newCurrentDir = await handleCommand(currentDir, command, args);

      if (newCurrentDir) {
        currentDir = newCurrentDir;
      }
      showPrompt();
    } catch (err) {
      console.error(getErrorMessage(err));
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
