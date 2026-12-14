import { ACTIONS, callSignature, COMPONENTS, type ComponentName } from "./core/catalog";

/** A block the instructions can teach: a component, or the ```app fence. */
export type BlockName = ComponentName | "app";

/** Blocks every card is built from; always taught, so the settings offer no switch for them. */
export const ALWAYS_TAUGHT: readonly BlockName[] = ["Card", "Row", "Stack", "Text", "Button"];

/** Blocks that need web lookups; left out of the instructions while those are off. */
export const WEB_BLOCKS: readonly BlockName[] = ["ImageSearch", "Map"];

/**
 * One step of the tree: `when` → the taught ones of `blocks` (joined with "or") and `then`; or a
 * fixed `text` kept only while all its `blocks` are taught, else its `fallback`.
 */
type Step =
  | { readonly when: string; readonly blocks: readonly BlockName[]; readonly then?: string }
  | { readonly text: string; readonly blocks: readonly BlockName[]; readonly fallback?: Step };

/** A line of the tree: its steps, joined into sentences. */
type Line = readonly Step[];

const to = (when: string, block: BlockName, then?: string): Step => ({ when, blocks: [block], then });

/**
 * The tree agents walk to choose each block: the user's need, then the first block whose condition
 * holds, specific blocks before generic ones. Each need's wording is the one that was tested against
 * past cards; edit it only with a new test run.
 */
const NEEDS: readonly { readonly need: string; readonly gate?: string; readonly lines: readonly Line[] }[] = [
  {
    need: "The user needs to see how something looks.",
    gate: "Only when the answer depends on the look itself, or on which part of the screen something is; not for questions about values, code or causes.",
    lines: [
      [to("One image that already combines several looks", "Image")],
      [to("Against a reference, an earlier version or another state", "Compare", ", the reference first")],
      [to("Points or areas on it matter", "Hotspots")],
      [to("Several looks", "Gallery"), to("One look", "Image")],
      [to("Colours", "Swatches")],
      [to("Something no file in the project shows", "ImageSearch")],
      [to("A visual no block draws, or one to play with", "app")],
    ],
  },
  {
    need: "The user needs to know whether something works.",
    lines: [
      [to("Checks you ran, and how each came out", "Acceptance")],
      [to("Defects, each with its status", "Findings")],
      [{ text: "One list keeps one block: Acceptance when most items are checks, Findings when most are defects", blocks: ["Acceptance", "Findings"] }],
      [
        to("A test run", "Tests"),
        to("Coverage", "Coverage"),
        to("A CI run", "Pipeline"),
        to("Packages", "Dependencies"),
        to("Which build is where", "Provenance"),
        to("Transcription errors", "Transcript"),
      ],
      [to("Command output", "Logs"), to("An exception", "StackTrace")],
      [to("The health of several workstreams", "Status"), to("Tasks by status", "Board")],
    ],
  },
  {
    need: "The user needs to compare numbers.",
    lines: [
      [to("Timings, before and after or A against B", "Benchmark")],
      [to("A trend, or more values than reading can compare", "Chart")],
      [to("Shares of one whole", "SegmentedBar")],
      [{ when: "One value against its range", blocks: ["Gauge", "Progress"] }, to("A trend inside a row", "Sparkline")],
      [
        to("Activity per day", "CalendarHeatmap"),
        to("Request timings", "Waterfall"),
        to("Sizes on disk", "Treemap"),
        to("Effort ranges", "Estimate"),
      ],
      [to("A few headline numbers", "Metric")],
      [to("A few numbers that each need words beside them", "Table")],
    ],
  },
  {
    need: "The user needs to understand how something works.",
    lines: [
      [to("Branches or loops", "Diagram")],
      [to("A straight sequence: a path, a lifecycle, a chain of causes, steps the user follows", "Steps")],
      [to("Dated events", "Timeline"), to("Phases", "Roadmap"), to("Dates on a month", "Calendar")],
      [to("A worked solution, revealed a step at a time", "Walkthrough")],
      [to("Nested structure: folders, classes, settings", "Tree"), to("JSON", "Json")],
    ],
  },
  {
    need: "The user needs to find or judge code.",
    lines: [
      [to("An edit to existing lines of code, proposed or made outside git", "Diff")],
      [to("Lines that matter", "Snippet"), to("A file to open", "File")],
      [
        to("Changes in git", "Changes", ", or Changes(sha) for a commit"),
        to("Recent commits", "Commits"),
        to("A pull request", "PullRequest"),
        to("Worktrees", "Environments"),
        to("Subagents", "Threads"),
      ],
      [to("Code that is in no file", "Code")],
    ],
  },
  {
    need: "The user needs to decide or act.",
    lines: [
      [to("More than one question", "Form", ", one field each")],
      [to("One question with several answers allowed", "Checklist")],
      [
        {
          text: "Wording they approve before it is written or posted → Draft for new wording, Diff for a change to existing wording, so they see what goes",
          blocks: ["Draft", "Diff"],
          fallback: to("Wording they approve before it is written or posted", "Draft"),
        },
      ],
      [to("Several steps of work they approve as a whole", "Plan")],
      [to("Three or more options with known trade-offs, scored on criteria they may weigh differently", "Decision")],
      [{ text: "Options picked by how they look, such as concepts or stills → Carousel, one Card each with its Image, a sentence and a Button", blocks: ["Carousel", "Image"] }],
      [to("Options that each need a picture or a sentence", "OptionCards")],
      [to("Options of a few words, or one next action to confirm", "Button", ", one each")],
      [{ text: "A step they take first, then report → one Button for when it's done", blocks: ["Button"] }],
      [{ text: "Add Other when the user may want an answer the options don't cover", blocks: ["Other"] }],
      [{ when: "Numbers to try", blocks: ["Slider", "Stepper"] }, to("Amounts per item", "EditableTable")],
      [{ when: "Practice", blocks: ["Quiz", "Flashcards"] }, to("A countdown", "Timer")],
      [to("Clear next questions", "FollowUps")],
    ],
  },
  {
    need: "The user needs a verdict, facts or notes.",
    lines: [
      [to("The verdict, or a warning they must not miss", "Callout")],
      [to("Several named values", "KeyValue")],
      [to("Items compared on several attributes", "Table")],
      [to("People, products or places", "Entity"), to("Places on a map", "Map"), to("Pages you read", "Sources")],
      [to("Separate notes, caveats or reasons", "List")],
      [to("A sentence or two", "Text")],
    ],
  },
];

const FORM_FIELDS: readonly BlockName[] = ["Radio", "Choice", "Select", "Toggle", "Input", "TextArea", "ListEditor", "DateInput", "Rating"];

/** [the habit, the blocks the fix needs]: the closing check of the tree. */
const HABITS: readonly (readonly [string, readonly BlockName[]])[] = [
  ["Buttons for options that needed a sentence (OptionCards)", ["OptionCards"]],
  ["OptionCards for options picked by how they look (Carousel)", ["Carousel", "Image"]],
  ["Buttons for options that trade off on several criteria (Decision)", ["Decision"]],
  ["words describing a look the user asked about (a capture)", ["Image"]],
  ["an Image with notes on its parts (Hotspots)", ["Hotspots"]],
  ["a Table of numbers read for a trend (Chart)", ["Chart"]],
  ["a List of checks you ran with their outcomes (Acceptance)", ["Acceptance"]],
  ["Steps that branch or loop (Diagram)", ["Diagram"]],
  ["Text quoting code (Snippet)", ["Snippet"]],
];

/** A block's call as the reference lists it; `shape` replaces the catalog summary, "" drops it. */
type Call = readonly [block: BlockName, shape?: string];

/** Every block once, with its call, grouped by the need it mostly serves; the settings group blocks the same way. */
const CALLS: readonly { readonly group: string; readonly calls: readonly Call[] }[] = [
  {
    group: "Layout",
    calls: [["Card"], ["Row"], ["Stack"], ["Grid"], ["Tabs"], ["Details"], ["Divider"], ["Carousel"], ["Badge"], ["Icon"]],
  },
  {
    group: "Seeing",
    calls: [
      ["Compare", "[src | {src, label?}], reference first; wipe, blink, pixel diff"],
      ["Hotspots", "numbered pins; w and h outline an area centred on x, y: {x, y (% across, down), w?, h? (% of the image), title, text?}"],
      ["Gallery"],
      ["Image", "path or https URL"],
      ["Swatches"],
      ["ImageSearch", "credited; aspect wide by default"],
      ["app"],
    ],
  },
  {
    group: "Checking",
    calls: [
      ["Acceptance", "[{name, status | cells: {column: status | {status, note?, evidence?}}}]; status: passed|failed|blocked|untested|claimed"],
      ["Findings", "[{severity, title, file?, line?, detail?, fix?, status?: open|fixed|confirmed|rejected}] or Load ESLint JSON, SARIF, tsc output"],
      ["Tests"],
      ["Coverage"],
      ["Pipeline", "Load gh run view <id> --json jobs, or [{name, status, jobs?}]"],
      ["Dependencies"],
      ["Provenance", "[{name, status, facts?: {branch, sha, build, device}}], source to live; expected flags mismatches"],
      ["Transcript", "[{name, words: [{text, start, end, speaker?}]} | {name, text}], the first is the reference; WER"],
      ["Logs"],
      ["StackTrace", "any language"],
      ["Status"],
      ["Board", "[{title, status, …}] or Load gh issue list --json"],
    ],
  },
  {
    group: "Numbers",
    calls: [
      ["Benchmark"],
      ["Chart"],
      ["SegmentedBar", "{label, value, tone?}"],
      ["Gauge", "max defaults to 100"],
      ["Progress"],
      ["Sparkline"],
      ["CalendarHeatmap"],
      ["Waterfall"],
      ["Treemap"],
      ["Estimate"],
      ["Metric", ""],
    ],
  },
  {
    group: "Explaining",
    calls: [
      ["Diagram"],
      ["Steps"],
      ["Timeline"],
      ["Roadmap"],
      ["Calendar"],
      ["Walkthrough", "{title, body, code?, language?} revealed a step at a time"],
      ["Tree"],
      ["Json", "collapsible; Load() it"],
    ],
  },
  {
    group: "Code",
    calls: [
      ["Diff"],
      ["Snippet"],
      ["File"],
      ["Changes"],
      ["Commits"],
      ["PullRequest", 'state, checks, review; target: omit for this branch\'s, or a number, "owner/repo#12" or a PR URL'],
      ["Environments", ""],
      ["Threads", "omit ids for this agent's subagents"],
      ["Code"],
    ],
  },
  {
    group: "Deciding",
    calls: [
      ["Form"],
      ["Checklist"],
      ["Draft", "rendered, with Source and Copy; Load a .md file for long text"],
      ["Plan", "[{title, detail?, files?, risk?, estimate?}]"],
      ["Decision"],
      ["OptionCards", "{value, title?, detail?, image?, icon?}; a list state picks several"],
      ["Button"],
      ["Other", "queued into the reply"],
      ["Radio"],
      ["Choice"],
      ["Select"],
      ["Toggle"],
      ["Input"],
      ["TextArea"],
      ["ListEditor"],
      ["DateInput"],
      ["Rating"],
      ["Slider"],
      ["Stepper"],
      ["EditableTable"],
      ["Quiz"],
      ["Flashcards"],
      ["Timer"],
      ["FollowUps", "a tap sends one"],
    ],
  },
  {
    group: "Facts and notes",
    calls: [
      ["Callout"],
      ["KeyValue"],
      ["Table"],
      ["Entity", "facts {label: value} open in its detail view"],
      ["Map"],
      ["Sources"],
      ["List"],
      ["Text"],
    ],
  },
];

/** Every block by the need it mostly serves, in the order the reference lists them. */
export const BLOCK_GROUPS: readonly { readonly group: string; readonly blocks: readonly BlockName[] }[] = CALLS.map(
  ({ group, calls }) => ({ group, blocks: calls.map(([block]) => block) }),
);

export const ALL_BLOCKS: readonly BlockName[] = BLOCK_GROUPS.flatMap((entry) => entry.blocks);

/**
 * The Code work preset: leaves out tool-report, web-timing, web-image, place, planning and learning
 * blocks.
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

function renderStep(step: Step, taught: ReadonlySet<BlockName>): string | null {
  if ("text" in step) {
    if (step.blocks.every((block) => taught.has(block))) return step.text;
    return step.fallback === undefined ? null : renderStep(step.fallback, taught);
  }
  const kept = step.blocks.filter((block) => taught.has(block));
  return kept.length === 0 ? null : `${step.when} → ${kept.join(" or ")}${step.then ?? ""}`;
}

function treeSection(taught: ReadonlySet<BlockName>): string {
  const needs = NEEDS.flatMap(({ need, gate, lines }) => {
    const kept = lines.flatMap((line) => {
      const steps = line.map((step) => renderStep(step, taught)).filter((step): step is string => step !== null);
      return steps.length === 0 ? [] : [`- ${steps.join(". ")}.`];
    });
    return kept.length === 0 ? [] : [[`**${need}**${gate === undefined ? "" : ` ${gate}`}`, ...kept].join("\n")];
  });
  const layout = [
    ...(taught.has("Details") ? ["Long extras the user may skip go in Details."] : []),
    ...(taught.has("Tabs") ? ["Parallel views of one thing, or alternatives of one kind, go in Tabs."] : []),
  ];
  const fields = FORM_FIELDS.filter((block) => taught.has(block));
  const habits = HABITS.filter(([, blocks]) => blocks.every((block) => taught.has(block))).map(([habit]) => habit);
  return [
    "## Choose each block",
    "For each part of a card, work out what the user needs from it, find that need below, and take the first block whose condition holds. Each list runs from specific to generic, and a generic block is right whenever its condition holds. A part may need two blocks, such as a capture and the numbers measured from it, and a reply may meet more than one need.",
    ...needs,
    [...layout, ...(fields.length > 0 && taught.has("Form") ? [`Form fields: ${fields.join(", ")}.`] : [])].join(" "),
    ...(habits.length > 0 ? [`**Before sending, check for the usual habits:** ${habits.join("; ")}.`] : []),
  ]
    .filter((part) => part !== "")
    .join("\n\n");
}

function describeCall([block, shape]: Call): string {
  if (block === "app") {
    return "```app: a self-contained HTML page (inline CSS/JS, CSS vars --foreground --muted-foreground --border --primary --card; sandboxed, no network); it stays in the reply, not render_ui";
  }
  const spec = COMPONENTS[block];
  const summary = shape ?? ("summary" in spec ? spec.summary : "");
  return summary ? `${callSignature(block, spec)}: ${summary}` : callSignature(block, spec);
}

function referenceSection(taught: ReadonlySet<BlockName>): string {
  const lines = CALLS.flatMap(({ group, calls }) => {
    const kept = calls.filter(([block]) => taught.has(block));
    return kept.length === 0 ? [] : [`- ${group}: ${kept.map(describeCall).join(" · ")}`];
  });
  return ["## Calls", "(? optional; tone: neutral|good|warn|bad|info)", ...lines].join("\n");
}

const SYNTAX = `## Language
One statement per line. \`$x = 8\` is state inputs bind to; \`name = expr\` names a value and \`f = (a, b) => expr\` a function; each bare expression renders. JS expressions incl. ** ?: ?? ?. ...spread, destructuring, \`x => { const y = ...; return y }\`, \`\${x}\`, the common list and text methods, Math.*, Object.keys/entries, Number(), String(), JSON.stringify; plus round(x, d), fmt(x, d), sum, Load(path). No if, for or reassignment. Named args go last: Slider($n, 0, 10, label: "N").
Actions: ${Object.entries(ACTIONS)
  .map(([name, spec]) => callSignature(name, spec))
  .join(" ")}; a list runs in order; Send posts as the user, with anything queued. When a reply has several independent choices, give each a Button with Queue and keep Send for the one that finishes it. comments: true lets the user comment on each item, editable: true lets them rewrite it. Plan, Decision, Findings and Form have their own send buttons; add no other.
Icon names (as in icon: "git-branch"): check x plus minus edit copy trash-2 download external-link play pause rotate-ccw search settings git-branch git-merge git-pull-request bug code terminal file-text folder clock calendar mail lock star pin link eye alert-triangle info globe smartphone laptop cloud layers puzzle.`;

function filesSection(extraFolders: readonly string[]): string {
  const extra = extraFolders.length > 0 ? `, under ${extraFolders.join(", ")}` : "";
  return `## Files
Save what you run to a file, in the format its block reads, and Load it by the path you wrote it to; never retype values a file or command output holds. Paths in the workspace (relative or absolute), the system temp folder (/tmp in bash, $env:TEMP in PowerShell)${extra} and the user's pasted attachments all read the same from any shell; scratch data in the temp folder stays out of git. Copy any other file into the temp folder first. Load reads JSON/CSV/TSV/JSONL into lists and objects, and other files (a log, tsc output, markdown) as text; Snippet, Image and Compare read files the same way. A new block reads its files afresh, so rewrite a file and show it again.`;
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
    needs: ["OptionCards", "Other"],
    code: `$start = "checklist"
Card("Pick an empty state for new projects", [
  OptionCards($start, [
    {value: "checklist", title: "Setup checklist", detail: "The three first steps, ticked off as they're done; most useful on day one"},
    {value: "sample", title: "Sample project", detail: "A filled-in demo to explore, then clear; shows the product at its best"},
    {value: "blank", title: "Blank with one prompt", detail: "Quietest; relies on the user knowing what to do"}
  ]),
  Button("Build the " + $start + " one", Send("Build the " + $start + " empty state"), variant: "primary"),
  Other()
])`,
  },
  {
    needs: ["Compare", "Hotspots"],
    code: `Card("The settings panel after the fix", [
  Compare([{src: "/tmp/panel-before.png", label: "Before"}, {src: "/tmp/panel-after.png", label: "After"}]),
  Hotspots("/tmp/panel-after.png", [
    {x: 30, y: 22, w: 40, h: 10, title: "Labels no longer overlap", text: "Long names wrap to two lines."},
    {x: 78, y: 64, title: "Still clipped", text: "The unit drops off at the narrowest width."}
  ])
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
Open with one plain sentence that gives the answer (previews show only text); the UI carries the rest, so never restate it. Wrap each \`\`\`ui block in one Card. The user never sees what your tools read: show the file, image or output a claim rests on.
If a block has errors, you get one request to fix it after the turn. The render_ui tool checks a spec before showing it: use it when a spec loads files you have not checked, put the answer sentence in its answer field, and make it the turn's last action.`;

const WEB_LOOKUPS_OFF = "Web lookups are off: https images and Gallery {query} won't load; show workspace files.";

export const GENUI_MARKER = "[paseo-plugin-genui]";

export function buildFullInstructions(options: InstructionOptions): string {
  const taught = taughtBlocks(options);
  return [
    GENUI_MARKER,
    INTRO,
    treeSection(taught),
    referenceSection(taught),
    SYNTAX,
    filesSection(options.extraFolders ?? []),
    ...(options.webLookups ? [] : [WEB_LOOKUPS_OFF]),
    examplesSection(taught),
  ]
    .filter((section) => section !== "")
    .join("\n\n");
}
