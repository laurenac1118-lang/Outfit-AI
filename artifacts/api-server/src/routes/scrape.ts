import { Router } from "express";

const router = Router();

router.get("/scrape", async (req, res) => {
  const { url } = req.query;

  if (!url || typeof url !== "string") {
    res.status(400).json({ error: "url query parameter is required" });
    return;
  }

  let targetUrl: string;
  try {
    targetUrl = new URL(url).href;
  } catch {
    res.status(400).json({ error: "Invalid URL provided" });
    return;
  }

  try {
    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Cache-Control": "no-cache",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      res.json({ imageUrl: null, title: null, brand: null, color: null, siteName: null });
      return;
    }

    const html = await response.text();

    const getMeta = (property: string): string | null => {
      const patterns = [
        new RegExp(`<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"),
        new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${property}["']`, "i"),
        new RegExp(`<meta[^>]+name=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"),
        new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+name=["']${property}["']`, "i"),
      ];
      for (const pattern of patterns) {
        const match = html.match(pattern);
        if (match?.[1]) return match[1].trim();
      }
      return null;
    };

    // --- Try JSON-LD schema.org for accurate product data ---
    let schemaName: string | null = null;
    let schemaBrand: string | null = null;
    let schemaImage: string | null = null;

    const ldBlocks = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
    if (ldBlocks) {
      for (const block of ldBlocks) {
        try {
          const content = block.replace(/<script[^>]*>/i, "").replace(/<\/script>/i, "").trim();
          const data = JSON.parse(content);
          const items = Array.isArray(data) ? data : [data];
          for (const item of items) {
            if (
              item["@type"] === "Product" ||
              item["@type"] === "IndividualProduct" ||
              (item.name && item.offers)
            ) {
              if (item.name && !schemaName) schemaName = item.name;
              if (item.brand?.name && !schemaBrand) schemaBrand = item.brand.name;
              if (item.image && !schemaImage) {
                schemaImage = Array.isArray(item.image) ? item.image[0] : item.image;
              }
            }
          }
        } catch {
          // ignore invalid JSON-LD
        }
      }
    }

    // --- Image ---
    const imageUrl =
      schemaImage ||
      getMeta("og:image") ||
      getMeta("twitter:image") ||
      getMeta("twitter:image:src") ||
      null;

    // --- Site name ---
    const siteName = getMeta("og:site_name") || null;

    // --- Title ---
    const ogTitle = getMeta("og:title") || getMeta("twitter:title");
    const htmlTitle = (() => {
      const m = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      return m?.[1]?.trim() || null;
    })();

    // URL slug fallback — extract product name from path
    const urlSlugTitle = (() => {
      try {
        const pathname = new URL(targetUrl).pathname;
        const segments = pathname.split("/").filter(Boolean);
        // Find the longest slug that looks like a product name (has hyphens, long enough)
        const slug = segments
          .filter((s) => s.includes("-") && s.length > 8 && !/^\d+$/.test(s))
          .sort((a, b) => b.length - a.length)[0];
        if (!slug) return null;
        const withoutExt = slug.replace(/\.(html?|php|aspx?|jsp)$/i, "");
        const withoutId = withoutExt
          .replace(/-p-\d+(-[a-z]+-\d+)*$/i, "")   // shein: -p-28432123-cat-1738
          .replace(/-\d{5,}(-\w+)?$/i, "")           // generic: -123456789
          .replace(/-id-?\d+$/i, "")                 // asos: -id-123456
          .replace(/-(pid|sku|item|prod)-?\d+$/i, ""); // common suffixes
        return withoutId
          .replace(/[-_]/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase())
          .trim();
      } catch {
        return null;
      }
    })();

    // Pick best title: schema > og/twitter (if it looks like a product name) > html title > url slug
    const isGenericDescription = (t: string | null): boolean => {
      if (!t) return true;
      const lower = t.toLowerCase();
      return (
        lower.includes("is mainly") ||
        lower.includes("fashion clothing") ||
        lower.includes("online shopping") ||
        lower.includes("free shipping") ||
        lower.startsWith("shop ") ||
        lower.length < 5
      );
    };

    let title =
      schemaName ||
      (!isGenericDescription(ogTitle) ? ogTitle : null) ||
      (!isGenericDescription(htmlTitle) ? htmlTitle : null) ||
      urlSlugTitle;

    // Strip site name suffix from title
    if (title && siteName) {
      const suffixes = [` | ${siteName}`, ` - ${siteName}`, ` – ${siteName}`, ` — ${siteName}`];
      for (const suffix of suffixes) {
        if (title.endsWith(suffix)) {
          title = title.slice(0, -suffix.length).trim();
          break;
        }
      }
    }
    if (title && title.length > 80) title = title.slice(0, 80);

    // --- Brand ---
    // Strip common non-brand subdomains (www, m, us, uk, en, app, store, shop...)
    const NON_BRAND_SUBDOMAINS = new Set(["www", "m", "us", "uk", "en", "app", "store", "shop", "mobile", "i"]);
    const hostname = new URL(targetUrl).hostname.toLowerCase();
    const parts = hostname.split(".");
    // Walk from left, skip non-brand subdomains
    let brandDomain: string | null = null;
    for (const part of parts) {
      if (!NON_BRAND_SUBDOMAINS.has(part) && !/^\d+$/.test(part) && part.length > 1) {
        brandDomain = part;
        break;
      }
    }
    // Only use hostname brand if it's not a generic TLD
    const TLDS = new Set(["com", "net", "org", "io", "co", "gov", "edu"]);
    if (brandDomain && TLDS.has(brandDomain)) brandDomain = null;

    const brand =
      schemaBrand ||
      siteName ||
      (brandDomain ? capitalize(brandDomain) : null);

    res.json({
      imageUrl: imageUrl || null,
      title: title || null,
      brand: brand || null,
      color: null,
      siteName: siteName || null,
    });
  } catch (err) {
    req.log.warn({ err }, "Failed to scrape URL");
    res.json({ imageUrl: null, title: null, brand: null, color: null, siteName: null });
  }
});

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default router;
