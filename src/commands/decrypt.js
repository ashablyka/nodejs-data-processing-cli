import { pipeline } from "node:stream/promises";
import crypto from "node:crypto";
import fs from "node:fs";

import { pathResolver } from "../utils/index.js";
import {
  ERROR_MESSAGE,
  SALT_LENGTH,
  AUTH_TAG_LENGTH,
  HEADER_LENGTH,
} from "../constants/index.js";

export const handleDecryptCommand = async (dir, commandOptions) => {
  const { input, output, password } = commandOptions.values;
  const absoluteInputPath = pathResolver(dir, input);
  const absoluteOutputPath = pathResolver(dir, output);

  try {
    const stat = await fs.promises.stat(absoluteInputPath);
    const fileSize = stat.size;

    if (fileSize < HEADER_LENGTH + AUTH_TAG_LENGTH) {
      console.log(ERROR_MESSAGE.OPERATION_FAILED);
      return;
    }

    const fileHandle = await fs.promises.open(absoluteInputPath, "r");

    const headerBuffer = Buffer.alloc(HEADER_LENGTH);
    await fileHandle.read(headerBuffer, 0, HEADER_LENGTH, 0);

    const authTagBuffer = Buffer.alloc(AUTH_TAG_LENGTH);
    await fileHandle.read(
      authTagBuffer,
      0,
      AUTH_TAG_LENGTH,
      fileSize - AUTH_TAG_LENGTH,
    );

    await fileHandle.close();

    const salt = headerBuffer.subarray(0, SALT_LENGTH);
    const iv = headerBuffer.subarray(SALT_LENGTH, HEADER_LENGTH);

    const key = await new Promise((resolve, reject) => {
      crypto.scrypt(password, salt, 32, (err, derivedKey) => {
        if (err) reject(err);
        else resolve(derivedKey);
      });
    });

    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTagBuffer);

    const readStream = fs.createReadStream(absoluteInputPath, {
      start: HEADER_LENGTH,
      end: fileSize - AUTH_TAG_LENGTH - 1,
    });

    const writeStream = fs.createWriteStream(absoluteOutputPath);

    await pipeline(readStream, decipher, writeStream);
  } catch {
    console.log(ERROR_MESSAGE.OPERATION_FAILED);
  }
};
