// Invisible BreadcrumbList JSON-LD for the "section routes" (pages that
// render through the shared Home component and therefore carry no
// page-level schema of their own). Schema only: nothing is added to the
// visible page, and titles/meta/content are untouched.
//
// Page names use the exact site-menu labels. Menu categories (Company,
// Newsroom & Public, Governance, Business, Connect) have no URLs of
// their own, so no category level is invented: Home > menu label.
const BASE = "https://www.themuslim.company";

export const BREADCRUMB_LABELS: Record<string, string> = {
  "/our-story": "Our Story",
  "/foundation": "Islamic Foundation",
  "/sectors": "Sectors",
  "/governance": "Governance",
  "/constitution": "Constitution",
  "/our-people": "Our People",
  "/environment": "Environment",
  "/humanitarian": "Humanitarian",
  "/technology": "Technology",
};

export function breadcrumbSchemaJson(routePath: string): string | null {
  const label = BREADCRUMB_LABELS[routePath];
  if (!label) return null;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    name: "Breadcrumb",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${BASE}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: label,
        item: `${BASE}${routePath}`,
      },
    ],
  });
}

class AppendToHead {
  constructor(private html: string) {}
  element(el: any) {
    el.append(this.html, { html: true });
  }
}

// Adds the breadcrumb schema script to <head>. Fail-safe: any problem
// returns the original response unchanged.
export function injectBreadcrumbSchema(
  response: Response,
  routePath: string
): Response {
  const json = breadcrumbSchemaJson(routePath);
  if (!json) return response;
  try {
    const script = `<script type="application/ld+json" data-breadcrumb-schema="true">${json}</script>`;
    return new HTMLRewriter()
      .on("head", new AppendToHead(script))
      .transform(response);
  } catch {
    return response;
  }
}
