import type { Metadata, Viewport } from "next";
import { site } from "./site";

// What every page's <head> says, and what a page adds to it. The website
// has the same file, apps/showcase/src/lib/seo.ts, and a test holds the two
// together: they're one site to a search engine and to anyone who shares a
// link.
//
// The icons aren't here. Next finds them by their file names in the app
// folder: icon.svg, favicon.ico and apple-icon.png, which
// scripts/make-icons.mjs draws from the first.

// The background of the site's theme, the blueprint preset, in light and
// dark, written out: a browser reads these before any stylesheet.
const background = { light: "#f9fbfc", dark: "#12181f" };

const title = `${site.name}: React components for enterprise applications`;

/** Goes in the root layout, as `metadata`. */
export const baseMetadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: title,
    template: `%s | ${site.name} React components`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author.name, url: site.author.url }],
  creator: site.author.name,
  publisher: site.author.name,
  category: "technology",
  keywords: [
    "React components",
    "React component library",
    "React UI library",
    "enterprise UI components",
    "business applications",
    "admin dashboard",
    "Radix UI",
    "SCSS",
    "BEM",
    "CSS custom properties",
    "design tokens",
    "accessible components",
    "data table",
    "charts",
    "date picker",
  ],
  // A page is indexed unless it says otherwise, with as much of its text
  // and as large a picture as a result has room for.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // Numbers and addresses in the docs are examples, not ones to call.
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    siteName: site.name,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
  },
};

/** Goes in the root layout, as `viewport`. */
export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: background.light },
    { media: "(prefers-color-scheme: dark)", color: background.dark },
  ],
};

interface Share {
  /** The page's address, from the root of the site. */
  path: string;
  /** The picture a shared link shows, from the root of the site. */
  image: string;
  /** What the picture shows, in words: the page's title. */
  title: string;
  description?: string;
  /** `"article"` for a page of the docs. */
  type?: "website" | "article";
}

/**
 * A page's canonical address and what a shared link to it shows.
 *
 * A page's `openGraph` replaces the layout's whole, it isn't merged into
 * it. So the site's name, the language and the type are said again here,
 * or a page that names its picture would lose them.
 */
export function share({
  path,
  image,
  title: pageTitle,
  description,
  type = "website",
}: Share): Pick<Metadata, "alternates" | "openGraph"> {
  return {
    alternates: { canonical: path },
    openGraph: {
      siteName: site.name,
      locale: "en_US",
      type,
      url: path,
      title: pageTitle,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          type: "image/png",
          // The home page's title already starts with the name.
          alt: pageTitle.startsWith(site.name)
            ? pageTitle
            : `${pageTitle}, on ${site.name}`,
        },
      ],
    },
  };
}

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
