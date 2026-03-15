import fs from "node:fs/promises";

import { pathResolver, calculateFileHash } from "../utils/index.js";

export const handleHashCompareCommand = async (dir, commandOptions) => {
  const { input, hash, algorithm } = commandOptions.values;
  const absoluteInputFilePath = pathResolver(dir, input);
  const actualHash = await calculateFileHash(absoluteInputFilePath, algorithm);

  const absoluteHashFilePath = pathResolver(dir, hash);

  const expectedHash = (await fs.readFile(absoluteHashFilePath, "utf-8"))
    .trim()
    .toLowerCase();

  console.log(`${actualHash === expectedHash ? "OK" : "MISMATCH"}`);
};
