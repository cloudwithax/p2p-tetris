import { serve } from "@hono/node-server";
import Gun from "gun";
import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => {
  return c.json({
    message: "P2P Tetris Relay Server",
    status: "running",
  });
});

app.get("/health", (c) => c.json({ status: "ok" }));

const port = 3001;

const server = serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);

// Gun.js needs the raw http.Server instance
// @hono/node-server's serve returns the http.Server
const gun = Gun({
  web: server,
  file: "data",
});

console.log("Gun.js relay initialized");
