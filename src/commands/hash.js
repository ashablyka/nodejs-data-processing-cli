import fs from "node:fs";
import crypto from "node:crypto";

import { pathResolver } from "../utils/index.js";

export const handleHashCommand = async (dir, commandOptions) => {
  const { input, algorithm, save } = commandOptions.values;
  const absoluteFilePath = pathResolver(dir, input);
  const readStream = fs.createReadStream(absoluteFilePath);
  const hash = crypto.createHash(algorithm);

  for await (const chunk of readStream) {
    hash.update(chunk);
  }

  const digest = hash.digest("hex");

  if (save) {
    const outputFilePath = `${absoluteFilePath}.${algorithm}`;
    await fs.promises.writeFile(outputFilePath, digest);
  }

  console.log(`${algorithm}: ${digest}`);
};
