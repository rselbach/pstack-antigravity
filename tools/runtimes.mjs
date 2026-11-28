// The Antigravity runtime that pstack-antigravity ships to: its Model names
// renderer, versioned manifest, and packaging validator.

import { isDeepStrictEqual } from "node:util";
import { code, codeList, PLUGIN, SKILLS } from "./plugin.mjs";

export const RUNTIMES = [
  {
    name: "Antigravity",
    mapping: "agy-tools.md",
    modelNames: agyModelNamesSection,
    skillPreambles: true,
    manifest: `${PLUGIN}/.antigravity-plugin/plugin.json`,
    validate: ({ manifest, read, statOf, checkExecutable }) =>
      validateAgyManifest(manifest, { read, statOf, checkExecutable }),
  },
].map((runtime) => ({
  ...runtime,
  tools: `${SKILLS}/poteto-mode/references/${runtime.mapping}`,
  notesHeader: `| Skill | On ${runtime.name} |`,
  preamble: runtime.skillPreambles
    ? `On ${runtime.name}, read the [platform mapping](../poteto-mode/references/${runtime.mapping}), ` +
      "including its per-skill notes, before following this skill."
    : null,
}));

// poteto-mode's Platform Adaptation sentence points at the runtime mapping.
export const PLATFORM_ADAPTATION_OPEN = "These skills use Claude Code tool names";

export function platformAdaptation() {
  const pointer = (runtime) => `On ${runtime.name}, read [\`references/${runtime.mapping}\`](references/${runtime.mapping})`;
  const [first, ...rest] = RUNTIMES;
  return [
    `${PLATFORM_ADAPTATION_OPEN} (the \`Skill\` tool, the \`Agent\` tool, \`AskUserQuestion\`) and the Claude model names ` +
      "the `Agent` tool accepts, as each Models section lists them.",
    `${pointer(first)} for the ${first.name} equivalent of a Claude tool, model, or skill named by these workflows.`,
    ...rest.map((runtime) => `${pointer(runtime)} instead.`),
  ].join(" ");
}

// The roles on one tier, as a backticked list.
const tierRoles = (models, tier) =>
  models.roles
    .filter((r) => r.tier === tier)
    .map((r) => code(r.role))
    .join(", ");

const panelSkills = (models) =>
  codeList([...new Set(models.roles.filter((r) => r.tier === "panel").map((r) => r.skill))]);

// The skills that dispatch on role models.
export const roleSkills = (models) => [...new Set(models.roles.map((r) => r.skill))].sort();

const agyScript = "hooks/session-start.sh";
const agyCommand = `./${agyScript} agy`;
export const AGY_HOOKS = {
  "pstack-routing": { SessionStart: [{ type: "command", command: agyCommand }] },
};

export function validateAgyManifest(manifest, { read, statOf, checkExecutable = true }) {
  const at = `${PLUGIN}/.antigravity-plugin/plugin.json`;
  if (manifest.name !== "pstack") throw new Error(`${at}: name "${manifest.name}" != "pstack"`);
  if (manifest.logo && !statOf(manifest.logo)?.isFile()) throw new Error(`${at}: ${manifest.logo} is not a file in the plugin`);
  const hooksFile = `${PLUGIN}/hooks.json`;
  if (!isDeepStrictEqual(JSON.parse(read(hooksFile)), AGY_HOOKS)) {
    throw new Error(`${hooksFile}: expected pstack-routing.SessionStart to run ${agyCommand}`);
  }
  const script = statOf(agyScript);
  if (!script?.isFile()) throw new Error(`${hooksFile}: ${agyScript} is not a file in the plugin`);
  if (checkExecutable && !(script.mode & 0o111)) throw new Error(`${hooksFile}: ${agyScript} is not executable`);
}

export function agyModelNamesSection(models) {
  return (
    "Skills name Claude Code model aliases in their Models sections. On Antigravity (`agy`), `invoke_subagent`'s " +
    "`Model` parameter accepts `inherit` (default, uses the parent's model), `flash_lite`, `flash`, and `pro`.\n\n" +
    "- The model sheet is `~/.gemini/config/pstack-models.md`. Before a skill that needs a role model " +
    `(${roleSkills(models).map(code).join(", ")}), read it. With no sheet, read \`setup-pstack\`'s \`SKILL.md\` ` +
    "and finish it first.\n" +
    "- Pass the role's model as `Model` on `invoke_subagent`. For `inherit-parent` or `auto`, omit `Model`.\n" +
    `- Roles that default to the worker model (${tierRoles(models, "worker")}): the worker model the user chose.\n` +
    `- Roles that default to the strongest model (${tierRoles(models, "strongest")}): the strongest model the user chose.\n` +
    `- Diverse-model panels (${panelSkills(models)}): the adversarial ` +
    "signal comes from model diversity. Use distinct available models and report when the panel shares a model family.\n\n" +
    "`/setup-pstack` writes the sheet."
  );
}
