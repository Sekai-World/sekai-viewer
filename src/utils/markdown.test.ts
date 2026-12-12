import { describe, expect, it } from "vitest";
import { createMarkdownParser } from "./markdown";

describe("createMarkdownParser", () => {
  it("links bare www domains as markdown-it 14 did", () => {
    expect(createMarkdownParser().render("www.example.com/a")).toContain(
      '<a href="http://www.example.com/a">'
    );
  });

  it("renders +++ blocks as details only with collapsible", () => {
    const md = "+++ Title\nbody\n+++";
    expect(createMarkdownParser({ collapsible: true }).render(md)).toContain(
      "<details>"
    );
    expect(createMarkdownParser().render(md)).not.toContain("<details>");
  });
});
