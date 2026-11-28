// Runtime packaging contracts: Antigravity manifest and hook commands.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { AGY_HOOKS, validateAgyManifest } from "../tools/runtimes.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

describe("validateAgyManifest", () => {
  const manifest = { name: "pstack", logo: "assets/pstack-icon.png" };
  const options = {
    read: () => JSON.stringify(AGY_HOOKS),
    statOf: (rel) => [manifest.logo, "hooks/session-start.sh"].includes(rel) ? { mode: 0o755, isFile: () => true } : null,
  };

  test("checks the native manifest and its routing command", () => {
    expect(() => validateAgyManifest(manifest, options)).not.toThrow();
    expect(() => validateAgyManifest({ ...manifest, name: "other" }, options)).toThrow('!= "pstack"');
    expect(() => validateAgyManifest({ ...manifest, logo: "missing.png" }, options)).toThrow("missing.png is not a file");
    expect(() => validateAgyManifest(manifest, { ...options, read: () => "{}" })).toThrow("pstack-routing.SessionStart");
  });

  test("requires the hook script on every host and execute bits on POSIX", () => {
    const plain = { ...options, statOf: () => ({ mode: 0o644, isFile: () => true }) };
    expect(() => validateAgyManifest(manifest, plain)).toThrow("hooks/session-start.sh is not executable");
    expect(() => validateAgyManifest(manifest, { ...plain, checkExecutable: false })).not.toThrow();
    const missing = { ...options, statOf: (rel) => rel === manifest.logo ? options.statOf(rel) : null };
    expect(() => validateAgyManifest(manifest, { ...missing, checkExecutable: false })).toThrow("hooks/session-start.sh is not a file");
  });
});

describe("manifests", () => {
  const json = (rel) => JSON.parse(readFileSync(join(repoRoot, rel), "utf8"));
  const rootPkg = json("package.json");
  const agy = json("plugins/pstack/.antigravity-plugin/plugin.json");

  test("the root package and Antigravity manifest agree on version and repository", () => {
    expect(agy.name).toBe("pstack");
    expect(rootPkg.name).toBe("pstack-antigravity");
    expect(agy.version).toBe(rootPkg.version);
    expect(agy.repository).toBe(rootPkg.repository);
    expect(agy.author).toBe(rootPkg.author.name);
  });
});
