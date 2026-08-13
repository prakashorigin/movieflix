import { spawn } from "node:child_process";

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const commands = [
  ["API", ["--prefix", "backend", "run", "dev"]],
  ["Client", ["run", "dev:client"]],
];

const children = commands.map(([name, args]) => {
  const child = spawn(npmCommand, args, { stdio: "inherit" });
  child.on("error", (error) => console.error(`${name} failed to start: ${error.message}`));
  return child;
});

let stopping = false;

function stop(signal = "SIGTERM") {
  if (stopping) return;
  stopping = true;
  children.forEach((child) => child.kill(signal));
}

process.on("SIGINT", () => stop("SIGINT"));
process.on("SIGTERM", () => stop());

children.forEach((child, index) => {
  child.on("exit", (code) => {
    if (!stopping && code !== 0) {
      console.error(`${commands[index][0]} stopped unexpectedly.`);
      stop();
      process.exitCode = code || 1;
    }
  });
});
