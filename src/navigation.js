import path from "node:path";
import fs from "node:fs/promises";

import {
  COLUMN_GAP,
  DIRECTORY_ITEM_TYPE,
  ERROR_MESSAGE,
} from "./constants/index.js";
import { sortDirectoryItems } from "./utils/index.js";

export const handleUpCommand = (dir) => path.dirname(dir);

export const handleCdCommand = async (dir, commandOptions) => {
  const [targetDir] = commandOptions.positionals;
  const absoluteTargetDir = path.resolve(dir, targetDir);
  const stat = await fs.stat(absoluteTargetDir);

  if (!stat.isDirectory()) {
    throw new Error(ERROR_MESSAGE.INVALID_INPUT);
  }

  return absoluteTargetDir;
};

export const handleLsCommand = async (currentDir) => {
  const items = await fs.readdir(currentDir, { withFileTypes: true });

  const normalizedItems = items.map((item) => ({
    name: item.name,
    type: item.isDirectory()
      ? DIRECTORY_ITEM_TYPE.FOLDER
      : DIRECTORY_ITEM_TYPE.FILE,
  }));

  const sortedItems = sortDirectoryItems(normalizedItems);

  const maxNameLength = sortedItems.reduce(
    (maxLength, item) => Math.max(maxLength, item.name.length),
    0,
  );

  for (const { name, type } of sortedItems) {
    console.log(name.padEnd(maxNameLength + COLUMN_GAP) + `[${type}]`);
  }
};
