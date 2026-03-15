import { pipeline } from "node:stream/promises";
import crypto from "node:crypto";
import fs from "node:fs";

import { pathResolver } from "../utils/index.js";
import { SALT_LENGTH, IV_LENGTH } from "../constants/index.js";

export const handleEncryptCommand = async (dir, commandOptions) => {
  const { input, output, password } = commandOptions.values;

  const absoluteInputPath = pathResolver(dir, input);
  const absoluteOutputPath = pathResolver(dir, output);

  const salt = crypto.randomBytes(SALT_LENGTH);
  const iv = crypto.randomBytes(IV_LENGTH);

  const key = await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 32, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });

  const readStream = fs.createReadStream(absoluteInputPath);

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const writeStream = fs.createWriteStream(absoluteOutputPath);

  await new Promise((resolve, reject) => {
    writeStream.write(Buffer.concat([salt, iv]), (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

  await pipeline(readStream, cipher, writeStream);

  const authTag = cipher.getAuthTag();

  await fs.promises.appendFile(absoluteOutputPath, authTag);
};
