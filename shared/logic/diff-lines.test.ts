import { describe, expect, it } from "vitest";
import { diffLines } from "./diff-lines";

describe("diffLines", () => {
  it("passes a bare hunk through unchanged", () => {
    expect(diffLines("@@ -1 +1 @@\n-a\n+b")).toEqual([
      { file: null, line: "@@ -1 +1 @@" },
      { file: null, line: "-a" },
      { file: null, line: "+b" },
    ]);
  });

  it("turns each file's git header into one row naming the file", () => {
    const patch = [
      "diff --git a/src/a.ts b/src/a.ts",
      "index 111..222 100644",
      "--- a/src/a.ts",
      "+++ b/src/a.ts",
      "@@ -1 +1 @@",
      "-old",
      "+new",
      "diff --git a/src/b.ts b/src/b.ts",
      "new file mode 100644",
      "--- /dev/null",
      "+++ b/src/b.ts",
      "@@ -0,0 +1 @@",
      "+++counter",
    ].join("\n");
    expect(diffLines(patch)).toEqual([
      { file: "src/a.ts" },
      { file: null, line: "@@ -1 +1 @@" },
      { file: null, line: "-old" },
      { file: null, line: "+new" },
      { file: "src/b.ts" },
      { file: null, line: "@@ -0,0 +1 @@" },
      { file: null, line: "+++counter" },
    ]);
  });

  it("names files from ---/+++ pairs without a git header, the old name for a deletion", () => {
    const patch = ["--- a/one.txt", "+++ b/one.txt", "@@ -1 +1 @@", "-x", "+y", "--- a/gone.txt", "+++ /dev/null", "@@ -1 +0,0 @@", "-z"].join(
      "\n",
    );
    expect(diffLines(patch).filter((entry) => entry.file !== null)).toEqual([{ file: "one.txt" }, { file: "gone.txt" }]);
  });
});
