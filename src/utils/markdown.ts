import MarkdownIt from "markdown-it";
import MarkdownItCollapsible from "markdown-it-collapsible";

/** The markdown-it setup shared by announcements and comments. */
export function createMarkdownParser({ collapsible = false } = {}) {
  const md = new MarkdownIt({ linkify: true, typographer: true });
  // markdown-it 15 (linkify-it 6) stopped linking bare domains such as
  // www.example.com by default; keep linking them as before.
  md.linkify.set({ fuzzyLink: true });
  return collapsible ? md.use(MarkdownItCollapsible) : md;
}
