import { Worker } from "node:worker_threads";
import os from "node:os";
import fs from "node:fs/promises";

import { pathResolver } from "../utils/index.js";
import { ERROR_MESSAGE } from "../constants/index.js";

const WORKER_SCRIPT = new URL("../workers/logWorker.js", import.meta.url);
const SCAN_BUF_SIZE = 4096;
const TOP_PATHS_COUNT = 2;

const findLineEnd = async (fileHandle, startPos, fileSize) => {
  if (startPos >= fileSize - 1) return fileSize - 1;
  const buffer = Buffer.alloc(SCAN_BUF_SIZE);
  let currentPos = startPos;

  while (currentPos < fileSize) {
    const bytesToRead = Math.min(SCAN_BUF_SIZE, fileSize - currentPos);

    const { bytesRead } = await fileHandle.read(
      buffer,
      0,
      bytesToRead,
      currentPos,
    );

    if (bytesRead === 0) break;
    const newlineIndex = buffer.subarray(0, bytesRead).indexOf("\n");
    if (newlineIndex !== -1) return currentPos + newlineIndex;
    currentPos += bytesRead;
  }

  return fileSize - 1;
};

const sumObjectCounts = (target, source) => {
  for (const [key, value] of Object.entries(source)) {
    target[key] = (target[key] ?? 0) + value;
  }
};

const runWorker = (filePath, start, end) => {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_SCRIPT, {
      workerData: { filePath, start, end },
    });
    worker.on("message", resolve);
    worker.on("error", reject);
    worker.on("exit", (code) => {
      if (code !== 0) reject(new Error(ERROR_MESSAGE.OPERATION_FAILED));
    });
  });
};

export const handleLogStatsCommand = async (dir, commandOptions) => {
  const { input, output } = commandOptions.values;

  const absoluteInputPath = pathResolver(dir, input);
  const absoluteOutputPath = pathResolver(dir, output);

  const cpuCount = os.cpus().length;

  const fileStat = await fs.stat(absoluteInputPath);
  const fileSize = fileStat.size;
  const chunkSize = Math.ceil(fileSize / cpuCount);

  const fileHandle = await fs.open(absoluteInputPath, "r");

  const chunks = [];

  try {
    let start = 0;

    for (let i = 0; i < cpuCount; i++) {
      if (start >= fileSize) break;

      let end;

      if (i === cpuCount - 1) {
        end = fileSize - 1;
      } else {
        const approxEnd = start + chunkSize - 1;
        end = await findLineEnd(fileHandle, approxEnd, fileSize);
      }

      chunks.push({ start, end });
      start = end + 1;
    }
  } finally {
    await fileHandle.close();
  }

  const partialResults = await Promise.all(
    chunks.map(({ start, end }) => runWorker(absoluteInputPath, start, end)),
  );

  const merged = {
    total: 0,
    levels: {},
    status: {},
    pathCounts: {},
    responseTimeSum: 0,
  };

  for (const partial of partialResults) {
    merged.total += partial.total;
    merged.responseTimeSum += partial.responseTimeSum;

    sumObjectCounts(merged.levels, partial.levels);
    sumObjectCounts(merged.status, partial.status);
    sumObjectCounts(merged.pathCounts, partial.pathCounts);
  }

  const avgResponseTimeMs = Number(
    (merged.responseTimeSum / merged.total).toFixed(2),
  );

  const topPaths = Object.entries(merged.pathCounts)
    .map(([p, count]) => ({ path: p, count }))
    .toSorted((a, b) => b.count - a.count)
    .slice(0, TOP_PATHS_COUNT);

  const result = {
    total: merged.total,
    levels: merged.levels,
    status: merged.status,
    topPaths,
    avgResponseTimeMs,
  };

  await fs.writeFile(absoluteOutputPath, JSON.stringify(result, null, 2));
};
