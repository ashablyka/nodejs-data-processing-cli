import path from "node:path";
import fs from "node:fs/promises";

import { COLUMN_GAP, DIRECTORY_ITEM_TYPE, ERROR_MESSAGE } from "./constants.js";
import { sortDirectoryItems } from "./utils/sortDirectoryItems.js";
import { assertArgsCount } from "./utils/assertArgsCount.js";

export const handleUpCommand = (dir, args) => {
  assertArgsCount(args, 0);

  return path.dirname(dir);
};

export const handleCdCommand = async (dir, args) => {
  assertArgsCount(args, 1);

  const [targetDir] = args;
  const absoluteTargetDir = path.resolve(dir, targetDir);
  const stat = await fs.stat(absoluteTargetDir);

  if (!stat.isDirectory()) {
    throw new Error(ERROR_MESSAGE.INVALID_INPUT);
  }

  return absoluteTargetDir;
};

export const handleLsCommand = async (currentDir, args) => {
  assertArgsCount(args, 0);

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
