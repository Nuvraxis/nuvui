import type { Metadata } from "next";
import { site } from "./site";

// What a search result shows is cut at about 60 characters of title and 160
// of description. People look for a part of a library by what it is and
// what it's for, "react date picker component", so a page's title in a
// result leads with that, and the description is cut where a sentence ends.

const componentName = /^[A-Z][A-Za-z0-9]*$/;

interface Titled {
  slugs: string[];
  data: { title: string; searchTitle?: string };
}

/**
 * A page's title in a search result, without the site's name. A page can
 * give its own as `searchTitle`. Otherwise a component's page says it's a
 * React component, a chart's says it's a React chart, and a guide keeps
 * its title.
 */
export function searchTitle({ slugs, data }: Titled): string {
  if (data.searchTitle) return data.searchTitle;
  const [folder, name] = slugs;
  if (!name) return data.title;
  if (folder === "components" || componentName.test(data.title)) {
    return `${data.title}: React component`;
  }
  if (folder === "charts") return `React ${data.title.toLowerCase()}`;
  return data.title;
}

/** The page's `title` metadata: its search title, then the site's name once. */
export function pageTitle(page: Titled): Metadata["title"] {
  const title = searchTitle(page);
  return title === page.data.title
    ? title
    : { absolute: `${title} | ${site.name}` };
}

const descriptionLength = 160;

/**
 * A description short enough not to be cut in a result: as many of its
 * sentences as fit. Where that leaves most of the room empty, the text is
 * cut at a word instead, with an ellipsis.
 */
export function metaDescription(text: string): string {
  if (text.length <= descriptionLength) return text;
  let kept = "";
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const next = kept ? `${kept} ${sentence}` : sentence;
    if (next.length > descriptionLength) break;
    kept = next;
  }
  if (kept.length >= descriptionLength * 0.6) return kept;
  const cut = text.slice(0, descriptionLength - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "")}…`;
}
