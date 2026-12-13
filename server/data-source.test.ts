import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { PluginHandlerContext } from "@getpaseo/plugin/server";
import { BLOCK_DATA_FOLDER, ensureBlockDataFolder, loadAgentFile, windowsReadings } from "./data-source";

type PaseoApi = PluginHandlerContext["paseo"];

function paseoAt(cwd: string): PaseoApi {
  return {
    agents: { ref: () => ({ current: () => ({ cwd }), refresh: async () => ({ agent: { cwd } }) }) },
  } as unknown as PaseoApi;
}

describe("windowsReadings", () => {
  it("reads Git Bash drive paths and /tmp the way the shell wrote them", () => {
    expect(windowsReadings("/c/Users/me/x.json", "win32")).toEqual(["C:/Users/me/x.json"]);
    expect(windowsReadings("/e", "win32")).toEqual(["E:/"]);
    expect(windowsReadings("/tmp/x.json", "win32")).toEqual([path.join(os.tmpdir(), "/x.json")]);
    expect(windowsReadings("/tmpfile.json", "win32")).toEqual([]);
    expect(windowsReadings("/srv/x.json", "win32")).toEqual([]);
  });

  it("leaves other platforms alone", () => {
    expect(windowsReadings("/c/x.json", "linux")).toEqual([]);
    expect(windowsReadings("/tmp/x.json", "darwin")).toEqual([]);
  });
});

describe("the .genui folder", () => {
  it("is created with a .gitignore that ignores itself, and an existing one is kept", async () => {
    const workspace = await mkdtemp(path.join(os.tmpdir(), "genui-ws-"));
    try {
      await ensureBlockDataFolder(workspace);
      const ignore = path.join(workspace, BLOCK_DATA_FOLDER, ".gitignore");
      expect(await readFile(ignore, "utf8")).toBe("*\n");
      await writeFile(ignore, "custom\n", "utf8");
      await ensureBlockDataFolder(workspace);
      expect(await readFile(ignore, "utf8")).toBe("custom\n");
    } finally {
      await rm(workspace, { recursive: true, force: true });
    }
  });

  it("is read by relative path, and a rewritten file reads afresh", async () => {
    const workspace = await mkdtemp(path.join(os.tmpdir(), "genui-ws-"));
    try {
      await mkdir(path.join(workspace, BLOCK_DATA_FOLDER), { recursive: true });
      const file = path.join(workspace, BLOCK_DATA_FOLDER, "bench.json");
      await writeFile(file, '{"p99": 180}', "utf8");
      expect(await loadAgentFile(paseoAt(workspace), "agent_genui_folder", ".genui/bench.json")).toEqual({
        ok: true,
        value: { p99: 180 },
      });
      await writeFile(file, '{"p99": 150}', "utf8");
      expect(await loadAgentFile(paseoAt(workspace), "agent_genui_folder", ".genui/bench.json")).toEqual({
        ok: true,
        value: { p99: 150 },
      });
    } finally {
      await rm(workspace, { recursive: true, force: true });
    }
  });
});

describe("absolute paths outside the workspace", () => {
  it("reads the system temp folder", async () => {
    const folder = await mkdtemp(path.join(os.tmpdir(), "genui-temp-"));
    try {
      const file = path.join(folder, "out.txt");
      await writeFile(file, "from-temp\n", "utf8");
      const loaded = await loadAgentFile(paseoAt("/nonexistent-workspace"), "agent_temp", file, { raw: true });
      expect(loaded).toEqual({ ok: true, value: "from-temp\n" });
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  });

  it("refuses a path in no allowed folder, naming .genui as the fix", async () => {
    const outside = path.join(os.homedir(), `.genui-outside-${Date.now()}.txt`);
    await writeFile(outside, "secret\n", "utf8");
    try {
      const loaded = await loadAgentFile(paseoAt("/nonexistent-workspace"), "agent_outside", outside, { raw: true });
      expect(loaded.ok).toBe(false);
      if (!loaded.ok) expect(loaded.error).toContain(".genui/");
    } finally {
      await rm(outside, { force: true });
    }
  });
});
