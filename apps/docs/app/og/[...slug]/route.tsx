import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { searchTitle } from "@/lib/search-result";
import { site } from "@/lib/site";
import { getPageImage, source } from "@/lib/source";

export const revalidate = false;

// The picture a shared link to a page of the docs shows, drawn like the
// website's own: a sheet on a grid, with the page's name large and a title
// block along the foot. The faces are the website's, pinned to one width
// and weight, as what draws an image can't read a variable font.
const app = path.join(process.cwd(), "app");
const fonts = path.join(app, "og", "fonts");
const display = readFile(path.join(fonts, "archivo-expanded-semibold.ttf"));
const reading = readFile(path.join(fonts, "martian-mono-medium.ttf"));
const logo = readFile(path.join(app, "icon.svg"), "base64");

// The site's dark theme, the blueprint preset, written out: an image has no
// stylesheet. apps/showcase/src/app/og has the same.
const colors = {
  background: "#12181f",
  foreground: "#ebeff2",
  muted: "#a1acb7",
  border: "#2c343d",
  primary: "#8cbadf",
};

// The folder of the docs a page is in, which is named after its package:
// table for @nuvui/table, components for @nuvui/react. A folder's own page,
// its index, is in it too. A page at the top, a guide, is in none. `path`
// is the page's file inside content/docs, written with forward slashes.
function folderOf(file: string): string | undefined {
  const parts = file.split("/");
  return parts.length > 1 ? parts[0] : undefined;
}

function packageOf(folder: string | undefined): string {
  if (!folder) return "Guide";
  return folder === "components" ? site.packageName : `@nuvui/${folder}`;
}

// The part of the docs a page is in, as the menu names it.
function sectionOf(folder: string | undefined): string {
  if (!folder) return "Docs";
  if (folder === "components") return "Components";
  return source.getPage([folder])?.data.title ?? "Docs";
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/og/[...slug]">,
) {
  const { slug } = await params;
  // The last segment is the file name, image.png.
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  const folder = folderOf(page.path);
  // Above the name: what the page is to a search, or for a guide, whose
  // name already says that, what the library is.
  const eyebrow =
    searchTitle(page) === page.data.title
      ? "React components for enterprise applications"
      : searchTitle(page);
  const titleBlock = [
    { label: "Part", value: packageOf(folder) },
    { label: "Section", value: sectionOf(folder) },
    { label: "License", value: "MIT" },
  ];

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: colors.background,
        backgroundImage: `linear-gradient(to right, ${colors.border} 1px, transparent 1px), linear-gradient(to bottom, ${colors.border} 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
        color: colors.foreground,
        fontFamily: "Display",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "56px 64px 0",
          fontSize: 32,
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: drawn into a picture, with no page to load it */}
        <img
          src={`data:image/svg+xml;base64,${await logo}`}
          alt=""
          width={44}
          height={44}
        />
        {`${site.name} docs`}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 18,
          padding: "0 64px",
        }}
      >
        <div
          style={{
            display: "flex",
            color: colors.primary,
            fontFamily: "Reading",
            fontSize: 25,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 64,
            lineHeight: 1.06,
            letterSpacing: -1.5,
          }}
        >
          {page.data.title}
        </div>
        <div
          style={{
            // A long description is cut, not left to fill the picture.
            display: "block",
            lineClamp: 2,
            color: colors.muted,
            fontFamily: "Reading",
            fontSize: 22,
            lineHeight: 1.5,
          }}
        >
          {page.data.description}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          borderTop: `2px solid ${colors.border}`,
          backgroundColor: colors.background,
          fontFamily: "Reading",
        }}
      >
        {titleBlock.map(({ label, value }, index) => (
          <div
            key={label}
            style={{
              display: "flex",
              flexDirection: "column",
              flexGrow: index === 0 ? 2 : 1,
              gap: 8,
              padding: index === 0 ? "22px 24px 24px 64px" : "22px 24px 24px",
              borderLeft: index === 0 ? "none" : `2px solid ${colors.border}`,
            }}
          >
            <div style={{ display: "flex", color: colors.muted, fontSize: 16 }}>
              {label}
            </div>
            <div style={{ display: "flex", fontSize: 22 }}>{value}</div>
          </div>
        ))}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Display", data: await display, weight: 600 },
        { name: "Reading", data: await reading, weight: 500 },
      ],
    },
  );
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    slug: getPageImage(page).segments,
  }));
}
