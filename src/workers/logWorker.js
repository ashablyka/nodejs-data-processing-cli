import { workerData, parentPort } from "node:worker_threads";
import fs from "node:fs";

const { filePath, start, end } = workerData;

const partial = {
  total: 0,
  levels: {},
  status: {},
  pathCounts: {},
  responseTimeSum: 0,
};

const parseLine = (line) => {
  if (!line) return;
  const [, level, , statusCode, responseTimeMs, , path] = line.split(" ");

  partial.total++;
  partial.levels[level] = (partial.levels[level] ?? 0) + 1;

  const statusClass = `${Math.floor(Number(statusCode) / 100)}xx`;
  partial.status[statusClass] = (partial.status[statusClass] ?? 0) + 1;
  partial.responseTimeSum += Number(responseTimeMs);
  partial.pathCounts[path] = (partial.pathCounts[path] ?? 0) + 1;
};

const stream = fs.createReadStream(filePath, { start, end, encoding: "utf8" });

let remainder = "";

for await (const chunk of stream) {
  const text = remainder + chunk;
  const lines = text.split(/\r?\n/);
  remainder = lines.pop();

  for (const line of lines) {
    parseLine(line.trim());
  }
}

if (remainder.trim()) {
  parseLine(remainder.trim());
}

parentPort.postMessage(partial);
