import { Button } from "@nuvui/react/button";
import { Download } from "lucide-react";
import type { Metadata } from "next";
import { FileTypes } from "@/components/icons/file-types";
import { IconBrowser } from "@/components/icons/icon-browser";
import { JsonLd } from "@/components/json-ld";
import { share } from "@/lib/seo";
import { absoluteUrl, docs, iconsHome, pages, site } from "@/lib/site";

// The file the icons are drawn in, saved from Figma. It's in the docs'
// public folder, which the site serves under /docs.
const figmaFile = `${docs.home}/NuvUI_Icons_Figma_File.fig`;

const page = pages.find((entry) => entry.path === iconsHome);
const description = page?.description ?? site.description;

export const metadata: Metadata = {
  // What a search result calls the page: what it is, in the words someone
  // looking for it would use.
  title: { absolute: `Line icons for React | ${site.name}` },
  description,
  ...share({
    path: iconsHome,
    image: "/og/icons.png",
    title: "Line icons for React",
    description,
  }),
};

export default function IconsPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${site.name} icons`,
          description,
          url: absoluteUrl(iconsHome),
        }}
      />
      <div className="site-backdrop">
        <section className="site-intro site-intro--wide">
          <h1 className="site-intro__title">Icons</h1>
          <p className="site-intro__lead">
            Line icons drawn for the library on a 24 pixel grid, in three
            styles: Standard, Rounded and Sharp. Each is a React component in
            the color of the text around it, and an SVG file. Below them are
            icons for types of file, with the extension on a colored tag.
          </p>
          <p className="site-intro__text">
            Press one to see it in each style and at each size, and to copy it.
            Installing them, naming them for screen readers and making icons of
            your own are in{" "}
            <a className="site-intro__link" href={`${docs.home}/icons`}>
              the docs
            </a>
            .
          </p>
          <div className="site-intro__actions">
            <Button asChild intent="secondary">
              <a href={figmaFile} download>
                <Download aria-hidden="true" size={16} />
                Download the Figma file
              </a>
            </Button>
          </div>
        </section>
      </div>
      <IconBrowser />
      <FileTypes />
    </>
  );
}
