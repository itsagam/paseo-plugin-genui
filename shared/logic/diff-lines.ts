export type DiffLine = { readonly file: string } | { readonly file: null; readonly line: string };

function pathOf(header: string, prefix: "a/" | "b/"): string {
  const name = header.slice(4).replace(/\t.*$/, "");
  return name.startsWith(prefix) ? name.slice(prefix.length) : name;
}

/**
 * A unified patch as display lines. Each file's header (`diff --git`, `index`, mode lines, `---`
 * and `+++`) becomes one row naming the file, so a patch over several files reads as a section
 * per file. Hunks and their lines pass through unchanged.
 */
export function diffLines(patch: string): DiffLine[] {
  const raw = patch.split("\n");
  const out: DiffLine[] = [];
  let inHeader = false;
  for (let i = 0; i < raw.length; i++) {
    const line = raw[i]!;
    const git = /^diff --git a\/(.+?) b\/(.+)$/.exec(line);
    if (git) {
      out.push({ file: git[2]! });
      inHeader = true;
      continue;
    }
    const next = raw[i + 1];
    if (line.startsWith("--- ") && next !== undefined && next.startsWith("+++ ")) {
      if (!inHeader) {
        const added = pathOf(next, "b/");
        out.push({ file: added === "/dev/null" ? pathOf(line, "a/") : added });
      }
      i++;
      inHeader = false;
      continue;
    }
    if (inHeader && !line.startsWith("@@")) continue;
    inHeader = false;
    out.push({ file: null, line });
  }
  return out;
}
