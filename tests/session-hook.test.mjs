// Antigravity's shipped SessionStart command, run for real: the mandate is
// injected unless ~/.gemini/config/pstack-models.md turns it off.
import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { agentSkills } from "../tools/generate.mjs";

const pluginRoot = fileURLToPath(new URL("../plugins/pstack/", import.meta.url));
const agyMandate = readFileSync(join(pluginRoot, "hooks/session-start-agy.md"), "utf8");
const agyHooks = JSON.parse(readFileSync(join(pluginRoot, "hooks.json"), "utf8"));
const agyCommand = agyHooks["pstack-routing"].SessionStart[0].command;

function runHook(sheet, command = agyCommand) {
  const home = mkdtempSync(join(tmpdir(), "pstack-hook-"));
  const sheetRoot = join(home, ".gemini/config");
  if (sheet !== null) {
    mkdirSync(sheetRoot, { recursive: true });
    writeFileSync(join(sheetRoot, "pstack-models.md"), sheet);
  }
  try {
    const r = spawnSync("sh", ["-c", command], {
      cwd: pluginRoot,
      env: { PATH: process.env.PATH, HOME: home },
      encoding: "utf8",
    });
    return { status: r.status, out: r.stdout, err: r.stderr };
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

describe("Antigravity SessionStart hook", () => {
  test("declares the hook in plugins/pstack/hooks.json", () => {
    expect(agyCommand).toBe("./hooks/session-start.sh agy");
  });

  test("the Antigravity mandate names only skills that exist and points at agy-tools.md", () => {
    const named = [...agyMandate.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]);
    const skills = new Set(agentSkills(join(pluginRoot, "skills")).map(({ name }) => name));
    expect(named).toContain("poteto-mode");
    expect(named.filter((name) => !skills.has(name))).toEqual([]);
    expect(agyMandate).toContain("references/agy-tools.md");
  });

  for (const arg of ["claude", "codex", "cursor"]) {
    test(`fails on unknown runtime argument ${JSON.stringify(arg)}`, () => {
      const r = runHook(null, `./hooks/session-start.sh ${arg}`);
      expect(r.status).toBe(2);
      expect(r.out).toBe("");
      expect(r.err.trimEnd()).toBe(`session-start.sh: unknown runtime '${arg}' (expected agy)`);
    });
  }

  test("injects the mandate when no sheet exists", () => {
    const r = runHook(null);
    expect(r.status).toBe(0);
    expect(r.err).toBe("");
    expect(JSON.parse(r.out)).toEqual({
      injectSteps: [{ systemMessage: { systemMessage: agyMandate.trimEnd() } }],
    });
  });

  test("defaults to agy when called without arguments", () => {
    const r = runHook(null, "./hooks/session-start.sh");
    expect(r.status).toBe(0);
    expect(r.err).toBe("");
    expect(JSON.parse(r.out)).toEqual({
      injectSteps: [{ systemMessage: { systemMessage: agyMandate.trimEnd() } }],
    });
  });

  test.each([
    ["session hook: on", "session hook: on\n", false],
    ["no session hook line", "bug-fix: pro\n", false],
    ["session hook: off", "session hook: off\n", true],
    ["CRLF session hook: off", "bug-fix: pro\r\nsession hook: off\r\n", true],
    ["UTF-8 BOM session hook: off", "\uFEFFsession hook: off\n", true],
    ["UTF-16 LE BOM session hook: off", Buffer.from("\uFEFFsession hook: off\r\n", "utf16le"), true],
  ])("handles %s", (_, sheet, off) => {
    const r = runHook(sheet);
    expect(r.status).toBe(0);
    expect(r.err).toBe("");
    expect(JSON.parse(r.out)).toEqual(
      off ? {} : { injectSteps: [{ systemMessage: { systemMessage: agyMandate.trimEnd() } }] },
    );
  });
});
