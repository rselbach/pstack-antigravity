import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { RUNTIMES } from "../tools/runtimes.mjs";

const form = Bun.YAML.parse(readFileSync(new URL("../.github/ISSUE_TEMPLATE/bug_report.yml", import.meta.url), "utf8"));
const options = form.body.find((field) => field.id === "runtime").attributes.options;

test("the installation dropdown starts with every runtime in RUNTIMES", () => {
  expect(options.slice(0, RUNTIMES.length)).toEqual(RUNTIMES.map((runtime) => runtime.name));
});

test("the installation dropdown includes the skills-only install option", () => {
  expect(options.slice(RUNTIMES.length)).toEqual(["Skills-only symlink install"]);
});
