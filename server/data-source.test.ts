import { realpathSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { PluginHandlerContext } from "@getpaseo/plugin/server";
import { loadAgentFile, windowsReadings } from "./data-source";

type PaseoApi = PluginHandlerContext["paseo"];

function paseoAt(cwd: string): PaseoApi {
  return {
    agents: { ref: () => ({ current: () => ({ cwd }), refresh: async () => ({ agent: { cwd } }) }) },
  } as unknown as PaseoApi;
}

describe("windowsReadings", () => {
  it("reads Git Bash's /tmp and drive paths, and PowerShell's drive-relative paths", () => {
    expect(windowsReadings("/c/Users/me/x.json", "E:\\proj", "win32")).toEqual(["C:/Users/me/x.json"]);
    expect(windowsReadings("/e", null, "win32")).toEqual(["E:/"]);
    expect(windowsReadings("/tmp/x.json", "E:\\proj", "win32")).toEqual([
      path.join(os.tmpdir(), "/x.json"),
      path.join("E:\\", "/tmp/x.json"),
    ]);
    expect(windowsReadings("/srv/x.json", "E:\\proj", "win32")).toEqual([path.join("E:\\", "/srv/x.json")]);
    expect(windowsReadings("/srv/x.json", null, "win32")).toEqual([]);
  });

  it("leaves paths with a drive or a share, and other platforms, alone", () => {
    expect(windowsReadings("C:/x.json", "E:\\proj", "win32")).toEqual([]);
    expect(windowsReadings("//server/share/x.json", "E:\\proj", "win32")).toEqual([]);
    expect(windowsReadings("/c/x.json", "/proj", "linux")).toEqual([]);
    expect(windowsReadings("/tmp/x.json", "/proj", "darwin")).toEqual([]);
  });
});

describe("reading what an agent wrote", () => {
  it("reads a workspace file by relative path, and a rewritten file afresh", async () => {
    const workspace = await mkdtemp(path.join(os.tmpdir(), "genui-ws-"));
    try {
      await mkdir(path.join(workspace, "out"), { recursive: true });
      const file = path.join(workspace, "out", "bench.json");
      await writeFile(file, '{"p99": 180}', "utf8");
      expect(await loadAgentFile(paseoAt(workspace), "agent_ws", "out/bench.json")).toEqual({
        ok: true,
        value: { p99: 180 },
      });
      await writeFile(file, '{"p99": 150}', "utf8");
      expect(await loadAgentFile(paseoAt(workspace), "agent_ws", "out/bench.json")).toEqual({
        ok: true,
        value: { p99: 150 },
      });
    } finally {
      await rm(workspace, { recursive: true, force: true });
    }
  });

  it("reads the system temp folder under either spelling of its name", async () => {
    const folder = await mkdtemp(path.join(os.tmpdir(), "genui-temp-"));
    try {
      await writeFile(path.join(folder, "out.txt"), "from-temp\n", "utf8");
      const paseo = paseoAt("/nonexistent-workspace");
      const short = path.join(folder, "out.txt");
      const long = path.join(realpathSync.native(folder), "out.txt");
      for (const spelling of new Set([short, long])) {
        expect(await loadAgentFile(paseo, "agent_temp", spelling, { raw: true }), spelling).toEqual({
          ok: true,
          value: "from-temp\n",
        });
      }
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  });

  it("refuses a path in no allowed folder, naming the temp folder as the fix", async () => {
    const outside = path.join(os.homedir(), `.genui-outside-${Date.now()}.txt`);
    await writeFile(outside, "secret\n", "utf8");
    try {
      const loaded = await loadAgentFile(paseoAt("/nonexistent-workspace"), "agent_outside", outside, { raw: true });
      expect(loaded.ok).toBe(false);
      if (!loaded.ok) expect(loaded.error).toContain("temp folder");
    } finally {
      await rm(outside, { force: true });
    }
  });
});
