import fs from "node:fs";
import crypto from "node:crypto";

export const calculateFileHash = async (filePath, algorithm) => {
  const readStream = fs.createReadStream(filePath);
  const hash = crypto.createHash(algorithm);

  for await (const chunk of readStream) {
    hash.update(chunk);
  }

  return hash.digest("hex");
};
