// The library's stylesheets, then this site's own. The library's rules are
// in cascade layers and this site's aren't, so the site's win wherever both
// set the same thing, whichever order they load in.
import "@nuvui/react/styles.css";
import "@nuvui/table/styles.css";
import "@nuvui/date-picker/styles.css";
import "@nuvui/charts/styles.css";
import "@nuvui/barcodes/styles.css";
import "@nuvui/chat/styles.css";
import "@nuvui/kanban/styles.css";
import "@nuvui/editor/styles.css";
import "@nuvui/emoji/styles.css";
import "@nuvui/map/styles.css";
import "@nuvui/flow/styles.css";
import "@nuvui/media/styles.css";
import "@nuvui/backgrounds/styles.css";
import "@nuvui/effects/styles.css";
import "@nuvui/3d/styles.css";
import "@nuvui/scheduler/styles.css";
import "@nuvui/org-chart/styles.css";
import "@nuvui/ask-panel/styles.css";
import "@/styles/index.scss";
import { Toaster } from "@nuvui/react/toast";
import type { Metadata } from "next";
import { Hydrated } from "@/components/hydrated";
import { Telemetry } from "@/components/telemetry";
import { baseMetadata, viewport } from "@/lib/seo";
import { siteThemeScript } from "@/lib/site-theme";
import { telemetry } from "@/lib/telemetry";
import { themeScript } from "@/lib/theme";

export const metadata: Metadata = baseMetadata;
export { viewport };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script below sets data-theme before React is there, to the
    // visitor's own choice, which the server can't know.
    <html lang="en" data-theme="system" suppressHydrationWarning>
      <head>
        <script
          // The theme has to be in place before the first paint, so this
          // can't wait for a script that loads. The text is a constant of
          // ours, with nothing from outside in it.
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
        <script
          // The same goes for a theme made on the Themes page and put on
          // the whole site. This one is a constant of ours too. The CSS it
          // puts in place is what that page stored.
          dangerouslySetInnerHTML={{ __html: siteThemeScript }}
        />
      </head>
      <body className="site-page">
        {/* The header and the footer are a layout further in, around the
            site's own pages. A block's preview has neither. */}
        {children}
        <Toaster />
        {telemetry.enabled && <Telemetry />}
        <Hydrated />
      </body>
    </html>
  );
}
