import { createGetUrl, loader } from "fumadocs-core/source";
import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";

const docs = defineDocs({
  dir: "content/docs",
  // `added` is the day a page's component was built, written as
  // 2026-10-11. It puts "New" beside the page's name for a while:
  // components/new-badge.tsx says how long, and checks how it's written.
  // It's a piece of text that may be left out, as a description is.
  // `searchTitle` is what a search result calls the page, where its title
  // alone doesn't say what it is: "Date pickers for React" for the page
  // called Dates. lib/search-result.ts says what a page gets without one.
  docs: {
    schema: pageSchema.extend({
      added: pageSchema.shape.description,
      searchTitle: pageSchema.shape.description,
    }),
  },
  meta: { schema: metaSchema },
});

// The app is served under /docs, which is its basePath in next.config.ts.
// Next adds that to every link and route by itself, so a page's url here is
// its path inside the app: the Button page is /components/button. Use
// docsPath from lib/site.ts for the address a visitor sees.
export const source = loader({
  baseUrl: "/",
  source: docs.toFumadocsSource(),
});

const getImageUrl = createGetUrl("/og");

// The image lives one segment below the page it belongs to, so the docs
// index, which has no slug of its own, still gets a path.
export function getPageImage(page: { slugs: string[] }) {
  const segments = [...page.slugs, "image.png"];
  return { segments, url: getImageUrl(segments) };
}
