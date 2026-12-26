const { mkdtempSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { randomUUID } = require("node:crypto");
const { createServer } = require("node:net");
const { once } = require("node:events");

module.exports = async () => {
  const { default: EmbeddedPostgres } = await import("embedded-postgres");
  const socket = createServer().listen(0, "127.0.0.1");
  await once(socket, "listening");
  const { port } = socket.address();
  socket.close();
  await once(socket, "close");

  const password = randomUUID();
  const postgres = new EmbeddedPostgres({
    databaseDir: mkdtempSync(join(tmpdir(), "taskforge-test-")),
    port,
    password,
    authMethod: "scram-sha-256",
    persistent: false,
    initdbFlags: ["--locale=C", "--encoding=UTF8", "--no-sync"],
    postgresFlags: ["-h", "127.0.0.1"],
    onLog: () => {},
  });
  await postgres.initialise();
  await postgres.start();
  globalThis.testPostgres = postgres;
  process.env.TASKFORGE_JEST_URL = `postgresql://postgres:${password}@127.0.0.1:${port}/postgres`;
};
