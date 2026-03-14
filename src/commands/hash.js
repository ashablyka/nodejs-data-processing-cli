import fs from "node:fs";

import { pathResolver, calculateFileHash } from "../utils/index.js";

export const handleHashCommand = async (dir, commandOptions) => {
  const { input, algorithm, save } = commandOptions.values;
  const absoluteFilePath = pathResolver(dir, input);
  const digest = await calculateFileHash(absoluteFilePath, algorithm);

  if (save) {
    const outputFilePath = `${absoluteFilePath}.${algorithm}`;
    await fs.promises.writeFile(outputFilePath, digest);
  }

  console.log(`${algorithm}: ${digest}`);
};
