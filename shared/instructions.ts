import { ACTIONS, callSignature, COMPONENTS, type ComponentName } from "./core/catalog";

/** A block the instructions can teach: a component, or the ```app fence. */
export type BlockName = ComponentName | "app";

/** Blocks every card is built from; always taught, so the settings offer no switch for them. */
export const ALWAYS_TAUGHT: readonly BlockName[] = ["Card", "Row", "Stack", "Text", "Button"];

/** Blocks that need web lookups; left out of the instructions while those are off. */
export const WEB_BLOCKS: readonly BlockName[] = ["ImageSearch", "Map"];

/**
 * One block as the instructions teach it: [block, what it shows, shape].
 * An empty `what` lists the bare signature; a missing `shape` takes the catalog summary, and "" drops it.
 */
type Pick = readonly [block: BlockName, what: string, shape?: string];

/**
 * Every block once, under what it shows, topics and blocks most used first. This list is both the
 * guide to choosing a block and the reference for writing it, so a block's job and its call sit together.
 */
const TOPICS: readonly { readonly topic: string; readonly picks: readonly Pick[] }[] = [
  {
    topic: "Layout",
    picks: [
      ["Card", ""],
      ["Row", ""],
      ["Stack", ""],
      ["Grid", ""],
      ["Details", "long extras the user may skip, closed"],
      ["Tabs", "parallel views of one thing"],
      ["Divider", ""],
      ["Carousel", ""],
    ],
  },
  {
    topic: "Text",
    picks: [
      ["Text", ""],
      ["List", "side notes, caveats, trade-offs, observations, a tone on each"],
      ["Callout", "one warning the user must not miss"],
      ["Badge", ""],
      ["Icon", ""],
    ],
  },
  {
    topic: "Code",
    picks: [
      ["Snippet", "lines the user asks to see, or a claim rests on; look them up right before, as edits shift them"],
      ["Diagram", "how something works: a flow, a request or render path, a lifecycle"],
      ["Steps", "an ordered sequence or procedure, file:line in each detail"],
      ["Tree", "structure: folders, class maps, nested settings"],
      ["File", "a file to open"],
      ["Code", "code that is in no file"],
    ],
  },
  {
    topic: "Numbers",
    picks: [
      ["Chart", "values across cases, sizes or time: line for series, bar for categories and ratios"],
      ["Metric", "2-4 headline numbers, in a Row", ""],
      ["Benchmark", "timings before and after, or A against B"],
      ["SegmentedBar", "shares of one whole", "{label, value, tone?}"],
      ["Gauge", "one value against its range", "max defaults to 100"],
      ["Sparkline", "a trend inside a row"],
      ["Progress", "how far along something is"],
    ],
  },
  {
    topic: "Results",
    picks: [
      [
        "Acceptance",
        "what you checked and how it came out: criteria, a verification, a review verdict",
        "[{name, status | cells: {column: status | {status, note?, evidence?}}}]; status: passed|failed|blocked|untested|claimed",
      ],
      [
        "Findings",
        "defects still to fix, from a review, lint or a type check; never passed, fixed or rejected items",
        "[{severity, title, file?, line?, detail?, fix?, status?: open|fixed|confirmed|rejected}] or Load ESLint JSON, SARIF, tsc output",
      ],
      ["Tests", "a test report; a run that fully passed needs only a sentence"],
      ["Logs", "build, server or command output"],
      ["StackTrace", "an exception", "any language"],
      ["Coverage", "test coverage"],
      ["Pipeline", "a CI run", "Load gh run view <id> --json jobs, or [{name, status, jobs?}]"],
      ["Dependencies", "outdated or vulnerable packages"],
      [
        "Provenance",
        "which build or revision is installed or deployed where",
        "[{name, status, facts?: {branch, sha, build, device}}], source to live; expected flags mismatches",
      ],
      ["Waterfall", "request or page-load timings"],
      ["Treemap", "what takes space"],
      [
        "Transcript",
        "transcription or speaker errors",
        "[{name, words: [{text, start, end, speaker?}]} | {name, text}], the first is the reference; WER",
      ],
    ],
  },
  {
    topic: "Changes",
    picks: [
      ["Changes", "what you changed, or a commit's changes"],
      ["Commits", "recent commits"],
      ["Diff", "an edit you propose to existing lines, its - and + lines copied from the real file"],
      ["Draft", "new text the user approves before it is written or posted: docs, PR comments, messages", "rendered, with Source and Copy; Load a .md file for long text"],
      [
        "PullRequest",
        "a pull request",
        'state, checks, review; target: omit for this branch\'s, or a number, "owner/repo#12" or a PR URL',
      ],
    ],
  },
  {
    topic: "Images",
    picks: [
      ["Image", "a screenshot or image you rely on; opening it with a tool does not show it to the user", "path or https URL"],
      ["Compare", "a visual difference: before and after, or output against a reference", "[src | {src, label?}], reference first; wipe, blink, pixel diff"],
      ["Hotspots", "problems pinned on an image", "{x, y (% across, down), title, text?}"],
      ["Gallery", "several images"],
      ["ImageSearch", "a photo of something no file shows", "credited; aspect wide by default"],
    ],
  },
  {
    topic: "Facts",
    picks: [
      ["Table", "items compared on several attributes, cells of a few words, numbers or Badges"],
      ["KeyValue", "a few named values, a settings readout"],
      ["Json", "an API response or a big JSON file", "collapsible; Load() it"],
      ["Timeline", "dated events, a history"],
      ["Sources", "the pages you read"],
      ["Entity", "products, places or people, in a Grid", "facts {label: value} open in its detail view"],
      ["Map", "places or a route"],
    ],
  },
  {
    topic: "Asking",
    picks: [
      ["Button", "2-5 options, one Button each"],
      ["Other", "a free-form answer beside the options", "queued into the reply"],
      ["Form", "more than one question"],
      ["Radio", ""],
      ["Choice", ""],
      ["Checklist", ""],
      ["Select", ""],
      ["Toggle", ""],
      ["Input", ""],
      ["TextArea", ""],
      ["ListEditor", ""],
      ["DateInput", ""],
      ["Rating", ""],
      ["Plan", "work not started that the user approves first", "[{title, detail?, files?, risk?, estimate?}]"],
      ["Decision", "approaches weighed against criteria"],
      ["OptionCards", "options shown as pictures or with details", "{value, title?, detail?, image?, icon?}; a list state picks several"],
      ["Swatches", "colours"],
      ["Slider", "a calculation's inputs, the result computed live in a Metric"],
      ["Stepper", ""],
      ["EditableTable", "amounts per item the user may change"],
      ["FollowUps", "next questions, at the end", "a tap sends one"],
    ],
  },
  {
    topic: "Planning",
    picks: [
      ["Board", "tasks or issues", "[{title, status, …}] or Load gh issue list --json"],
      ["Status", "workstream health"],
      ["Roadmap", "dated phases"],
      ["Estimate", "how long work takes"],
      ["Calendar", "dated items on a month"],
      ["CalendarHeatmap", "activity per day"],
      ["Environments", "this project's worktrees", ""],
      ["Threads", "the status of subagents", "omit ids for this agent's subagents"],
    ],
  },
  {
    topic: "Other",
    picks: [
      ["Walkthrough", "a worked solution", "{title, body, code?, language?} revealed a step at a time"],
      ["Quiz", "checking understanding"],
      ["Flashcards", "practice cards"],
      ["Timer", "a countdown or stopwatch"],
      ["app", "a game, simulation or custom visual no block draws"],
    ],
  },
];

/** Every block by topic, in the order the instructions list them. */
export const BLOCK_GROUPS: readonly { readonly group: string; readonly blocks: readonly BlockName[] }[] = TOPICS.map(
  ({ topic, picks }) => ({ group: topic, blocks: picks.map(([block]) => block) }),
);

export const ALL_BLOCKS: readonly BlockName[] = BLOCK_GROUPS.flatMap((entry) => entry.blocks);

/**
 * The Code work preset: leaves out tool-report, web-timing, image-set, place, planning and learning
 * blocks. In the order the instructions list them.
 */
export const CODE_WORK_HIDDEN: readonly BlockName[] = [
  "Tests",
  "Coverage",
  "Pipeline",
  "Dependencies",
  "Provenance",
  "Waterfall",
  "Treemap",
  "PullRequest",
  "Hotspots",
  "Gallery",
  "ImageSearch",
  "Entity",
  "Map",
  "DateInput",
  "Rating",
  "Board",
  "Roadmap",
  "Estimate",
  "Calendar",
  "CalendarHeatmap",
  "Environments",
  "Threads",
  "Quiz",
  "Flashcards",
  "Timer",
];

export interface InstructionOptions {
  readonly webLookups: boolean;
  readonly extraFolders?: readonly string[];
  readonly hiddenBlocks?: readonly string[];
}

export function taughtBlocks({ webLookups, hiddenBlocks = [] }: InstructionOptions): ReadonlySet<BlockName> {
  const hidden = new Set<string>(hiddenBlocks);
  if (!webLookups) for (const name of WEB_BLOCKS) hidden.add(name);
  for (const name of ALWAYS_TAUGHT) hidden.delete(name);
  return new Set(ALL_BLOCKS.filter((name) => !hidden.has(name)));
}

function describe([block, what, shape]: Pick): string {
  let call: string;
  if (block === "app") {
    call = "```app: a self-contained HTML page (inline CSS/JS, CSS vars --foreground --muted-foreground --border --primary --card; sandboxed, no network)";
  } else {
    const spec = COMPONENTS[block];
    const summary = shape ?? ("summary" in spec ? spec.summary : "");
    call = summary ? `${callSignature(block, spec)}: ${summary}` : callSignature(block, spec);
  }
  return what === "" ? call : `${what} → ${call}`;
}

/** [the wrong block, the right block, the mistake]: checked before a reply is sent. */
const MISTAKES: readonly (readonly [BlockName, BlockName, string])[] = [
  ["Table", "Chart", "numbers across cases or time in a Table belong in a Chart"],
  ["List", "Acceptance", "checks and their outcomes in a List belong in Acceptance"],
  ["Text", "Steps", "a numbered list in Text belongs in Steps"],
  ["Code", "Snippet", "a file's lines in Code belong in a Snippet"],
  ["Code", "Diff", "an edit in Code belongs in a Diff"],
];

function blocksSection(taught: ReadonlySet<BlockName>): string {
  const lines = TOPICS.flatMap(({ topic, picks }) => {
    const kept = picks.filter(([block]) => taught.has(block));
    return kept.length === 0 ? [] : [`- ${topic}: ${kept.map(describe).join(" · ")}`];
  });
  const mistakes = MISTAKES.filter(([wrong, right]) => taught.has(wrong) && taught.has(right)).map(
    ([, , text]) => text,
  );
  return [
    "## Blocks, by what they show",
    "Each block has one job, written before its arrow. For every part of a card, find what it shows below and use that block: it is required whenever it fits, and Text, List, Table and Code are only for what nothing else covers. Choose afresh for each reply instead of reusing the same few blocks.",
    "(? optional; tone: neutral|good|warn|bad|info)",
    ...lines,
    ...(mistakes.length > 0 ? [`Before sending, fix these: ${mistakes.join("; ")}.`] : []),
  ].join("\n");
}

const SYNTAX = `## Language
One statement per line. \`$x = 8\` is state inputs bind to; \`name = expr\` names a value and \`f = (a, b) => expr\` a function; each bare expression renders. JS expressions incl. ** ?: ?? ?. ...spread, destructuring, \`x => { const y = ...; return y }\`, \`\${x}\`, the common list and text methods, Math.*, Object.keys/entries, Number(), String(), JSON.stringify; plus round(x, d), fmt(x, d), sum, Load(path). No if, for or reassignment. Named args go last: Slider($n, 0, 10, label: "N").
Actions: ${Object.entries(ACTIONS)
  .map(([name, spec]) => callSignature(name, spec))
  .join(" ")}; a list runs in order; Send posts as the user, with anything queued. A Button's Send text reads as the user's reply. When a reply has several independent choices, give each a Button with Queue and keep Send for the one that finishes it. comments: true lets the user comment on each item, editable: true lets them rewrite it. Plan, Decision, Findings and Form have their own send buttons; add no other.
Icon names (as in icon: "git-branch"): check x plus minus edit copy trash-2 download external-link play pause rotate-ccw search settings git-branch git-merge git-pull-request bug code terminal file-text folder clock calendar mail lock star pin link eye alert-triangle info globe smartphone laptop cloud layers puzzle.`;

function filesSection(extraFolders: readonly string[]): string {
  const extra = extraFolders.length > 0 ? `, under ${extraFolders.join(", ")}` : "";
  return `## Files
Measure with a command or script, write the result to a file and Load it by the path you wrote it to: never retype numbers or output. Paths in the workspace (relative or absolute), the system temp folder (/tmp in bash, $env:TEMP in PowerShell)${extra} and the user's pasted attachments all read the same from any shell; scratch data in the temp folder stays out of git. Copy any other file into the temp folder first. Load reads JSON/CSV/TSV/JSONL into lists and objects, and other files (a log, tsc output, markdown) as text; Snippet, Image and Compare read files the same way. A new block reads its files afresh, so rewrite a file and show it again.`;
}

/** A short example and the blocks it needs; shown only when all of them are taught. */
const EXAMPLES: readonly { readonly needs: readonly BlockName[]; readonly code: string }[] = [
  {
    needs: ["Diagram", "Steps", "Snippet"],
    code: `Card("How a login is handled", [
  Diagram("flowchart LR\\n  B[Browser] -->|POST /login| A[loginHandler]\\n  A --> V{password ok?}\\n  V -->|no| E[401]\\n  V -->|yes| S[create session]", {V: "bcrypt compare (login.ts:22)"}),
  Steps([{title: "Rate limit", detail: "5 tries a minute per IP (login.ts:14)"}, {title: "Check the password", detail: "a miss returns 401 (login.ts:22)"}]),
  Snippet("src/auth/login.ts", 12, 34)
])`,
  },
  {
    needs: ["Metric", "Chart", "Acceptance"],
    code: `data = Load("/tmp/latency.json")
Card("Latency after the cache change", [
  Row([Metric("Median", data.median + " ms", tone: "good"), Metric("P99", data.p99 + " ms")]),
  Chart("line", data.labels, data.series, unit: "ms"),
  Acceptance([{name: "P99 under 200 ms", status: "passed"}, {name: "No stale reads after a write", status: "untested"}])
])`,
  },
  {
    needs: ["Tests", "Changes"],
    code: `Card("Retries on 429", [Tests(Load("/tmp/tests.json")), Changes()])`,
  },
  {
    needs: ["Table", "Badge", "List", "Other"],
    code: `Card("Caching options", [
  Table(["Option", "Speed", "Ops cost"], [["In memory", Badge("fastest", tone: "good"), "none"], ["Redis", Badge("fast", tone: "good"), "a server"]]),
  List([{title: "In memory is lost on restart", tone: "warn"}]),
  Button("Use in memory", Send("Use in memory"), variant: "primary"),
  Button("Use Redis", Send("Use Redis")),
  Other()
])`,
  },
  {
    needs: ["Form", "Radio", "Checklist", "TextArea"],
    code: `$scope = "fix"
$checks = []
$notes = ""
Card("Before I start", [Form([
  Radio($scope, [{value: "fix", detail: "Only the crash"}, {value: "refactor", detail: "The crash and the loader around it"}], label: "How far should it go?"),
  Checklist($checks, ["Unit tests", "A manual run"], label: "What should I check?"),
  TextArea($notes, label: "Anything else?")
], submit: "Send answers")])`,
  },
  {
    needs: ["Choice", "Slider", "Metric"],
    code: `$seats = 10
$plan = "Pro"
price = $plan == "Pro" ? 29 : 12
Card("Estimate", [
  Row([Choice($plan, ["Basic", "Pro"]), Slider($seats, 1, 50, label: "Seats")]),
  Metric("Total", "$" + fmt(price * $seats)),
  Button("Go with " + $plan, Send("Go with " + $plan), variant: "primary")
])`,
  },
];

function examplesSection(taught: ReadonlySet<BlockName>): string {
  const shown = EXAMPLES.filter((example) => example.needs.every((block) => taught.has(block)));
  return shown.length === 0
    ? ""
    : ["## Examples", ...shown.map((example) => `\`\`\`ui\n${example.code}\n\`\`\``)].join("\n");
}

const INTRO = `# Inline UI
This chat renders \`\`\`ui blocks as live UI. A reply longer than a few sentences uses them: never a markdown table, a numbered list, pasted output or a code dump. Write them only in replies to the user, never in progress notes, files, commits, PR text or tool input.
Open with one plain sentence that gives the answer (previews show only text), then one \`\`\`ui block whose root is a single Card; do not restate the card in prose. The user never sees what your tools read: show the file, image or output a claim rests on.
If a block has errors, you get one request to fix it after the turn. The render_ui tool checks a spec before showing it: use it when a spec loads files you have not checked, put the answer sentence in its answer field, and make it the turn's last action.`;

const WEB_LOOKUPS_OFF = "Web lookups are off: https images and Gallery {query} won't load; show workspace files.";

export const GENUI_MARKER = "[paseo-plugin-genui]";

export function buildFullInstructions(options: InstructionOptions): string {
  const taught = taughtBlocks(options);
  return [
    GENUI_MARKER,
    INTRO,
    blocksSection(taught),
    SYNTAX,
    filesSection(options.extraFolders ?? []),
    ...(options.webLookups ? [] : [WEB_LOOKUPS_OFF]),
    examplesSection(taught),
  ]
    .filter((section) => section !== "")
    .join("\n\n");
}
