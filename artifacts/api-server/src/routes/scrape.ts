import { Router } from "express";

const router = Router();

// Chrome-style headers to bypass most bot detection
const CHROME_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Accept-Encoding": "gzip, deflate, br",
  "Cache-Control": "max-age=0",
  "Sec-Ch-Ua": '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
  "Sec-Ch-Ua-Mobile": "?0",
  "Sec-Ch-Ua-Platform": '"Windows"',
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "none",
  "Sec-Fetch-User": "?1",
  "Upgrade-Insecure-Requests": "1",
};

// URLs that look like product images vs. UI chrome
function isLikelyProductImage(url: string): boolean {
  if (!url || !url.startsWith("http")) return false;
  const lower = url.toLowerCase();
  if (/\.(svg|ico|gif)(\?|$)/.test(lower)) return false;
  if (
    /favicon|logo|sprite|icon|badge|star|rating|payment|button|arrow|social|share|header|footer|nav|menu|banner|placeholder|blank|pixel|track|analyt/i.test(
      lower
    )
  )
    return false;
  if (/\d{1,2}x\d{1,2}/.test(lower)) return false; // tiny images like 1x1, 2x2
  return true;
}

// Extract meta tag content from HTML
function getMeta(html: string, property: string): string | null {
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
}

// Parse JSON-LD schema.org product data
function parseJsonLd(html: string) {
  let name: string | null = null;
  let brand: string | null = null;
  let image: string | null = null;

  const ldBlocks = html.match(
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  );
  if (ldBlocks) {
    for (const block of ldBlocks) {
      try {
        const content = block
          .replace(/<script[^>]*>/i, "")
          .replace(/<\/script>/i, "")
          .trim();
        const data = JSON.parse(content);
        const items = Array.isArray(data) ? data : [data];
        for (const item of items) {
          const isProduct =
            item["@type"] === "Product" ||
            item["@type"] === "IndividualProduct" ||
            (item.name && item.offers);
          if (isProduct) {
            if (item.name && !name) name = item.name;
            if (item.brand?.name && !brand) brand = item.brand.name;
            if (item.image && !image) {
              const raw = Array.isArray(item.image) ? item.image[0] : item.image;
              const candidate = typeof raw === "string" ? raw : raw?.url;
              if (candidate && isLikelyProductImage(candidate)) image = candidate;
            }
          }
        }
      } catch {
        // ignore invalid JSON-LD
      }
    }
  }
  return { name, brand, image };
}

// Find first image-like URL in any embedded JSON in <script> tags
function findImageInScriptJson(html: string): string | null {
  const scriptMatches = html.match(/<script[^>]*>([\s\S]{20,50000}?)<\/script>/gi);
  if (!scriptMatches) return null;

  for (const script of scriptMatches) {
    // Look for http image URLs in the script content
    const imageUrls = [...script.matchAll(/["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp)[^"']*?)["']/gi)];
    for (const match of imageUrls) {
      const url = match[1];
      if (isLikelyProductImage(url) && url.length < 500) return url;
    }
  }
  return null;
}

// Scrape the product page directly
async function scrapeDirectly(targetUrl: string) {
  const response = await fetch(targetUrl, {
    headers: CHROME_HEADERS,
    redirect: "follow",
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) return null;
  const html = await response.text();
  return html;
}

// Use Jina AI Reader to get rendered page content (free, no API key)
async function scrapeWithJina(targetUrl: string): Promise<string | null> {
  try {
    const response = await fetch(`https://r.jina.ai/${targetUrl}`, {
      headers: {
        Accept: "text/plain",
        "X-Timeout": "10",
        "X-Return-Format": "text",
      },
      signal: AbortSignal.timeout(14000),
    });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

// Extract first product image URL from Jina's markdown/text response
function extractImageFromJinaResponse(text: string): string | null {
  // Markdown image syntax: ![alt](url)
  const mdImages = [...text.matchAll(/!\[.*?\]\((https?:\/\/[^)]+)\)/g)];
  for (const m of mdImages) {
    if (isLikelyProductImage(m[1])) return m[1];
  }
  // Plain URLs ending in image extensions
  const urlImages = [...text.matchAll(/(https?:\/\/\S+\.(?:jpg|jpeg|png|webp)\S*)/g)];
  for (const m of urlImages) {
    const url = m[1].replace(/[,;'")\]>]+$/, ""); // strip trailing punctuation
    if (isLikelyProductImage(url)) return url;
  }
  return null;
}

// Extract product name from URL slug
function extractSlugTitle(targetUrl: string): string | null {
  try {
    const pathname = new URL(targetUrl).pathname;
    const segments = pathname.split("/").filter(Boolean);
    const slug = segments
      .filter((s) => s.includes("-") && s.length > 8 && !/^\d+$/.test(s))
      .sort((a, b) => b.length - a.length)[0];
    if (!slug) return null;
    const cleaned = slug
      .replace(/\.(html?|php|aspx?|jsp)$/i, "")
      .replace(/-p-\d+(-[a-z]+-\d+)*$/i, "")
      .replace(/-\d{5,}(-\w+)?$/i, "")
      .replace(/-id-?\d+$/i, "")
      .replace(/-(pid|sku|item|prod|gid|cat)-?\d+$/i, "");
    return cleaned
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();
  } catch {
    return null;
  }
}

function isGenericTitle(t: string | null): boolean {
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
}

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
    // ── Phase 1: Direct HTML scrape ──────────────────────────────────────
    let html: string | null = null;
    try {
      html = await scrapeDirectly(targetUrl);
    } catch {
      // blocked or timeout — continue to fallback
    }

    let imageUrl: string | null = null;
    let title: string | null = null;
    let brand: string | null = null;
    let siteName: string | null = null;

    if (html) {
      const schema = parseJsonLd(html);
      imageUrl = schema.image;
      title = schema.name;
      brand = schema.brand;

      if (!imageUrl) imageUrl = getMeta(html, "og:image") || getMeta(html, "twitter:image") || getMeta(html, "twitter:image:src");
      if (!imageUrl) imageUrl = findImageInScriptJson(html);

      siteName = getMeta(html, "og:site_name");
      const ogTitle = getMeta(html, "og:title") || getMeta(html, "twitter:title");
      const htmlTitle = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() ?? null;

      if (!title) {
        title =
          (!isGenericTitle(ogTitle) ? ogTitle : null) ||
          (!isGenericTitle(htmlTitle) ? htmlTitle : null) ||
          extractSlugTitle(targetUrl);
      }

      if (!brand) {
        const NON_BRAND = new Set(["www", "m", "us", "uk", "en", "app", "store", "shop", "mobile", "i"]);
        const TLDS = new Set(["com", "net", "org", "io", "co", "gov", "edu"]);
        const hostname = new URL(targetUrl).hostname.toLowerCase();
        const brandPart = hostname.split(".").find((p) => !NON_BRAND.has(p) && !TLDS.has(p) && !/^\d+$/.test(p) && p.length > 1);
        brand = siteName || (brandPart ? capitalize(brandPart) : null);
      }
    }

    // ── Phase 2: Jina AI Reader fallback (JS-rendered sites like SHEIN) ──
    if (!imageUrl) {
      req.log?.info?.({ url: targetUrl }, "Direct scrape got no image, trying Jina reader");
      const jinaText = await scrapeWithJina(targetUrl);
      if (jinaText) {
        imageUrl = extractImageFromJinaResponse(jinaText);

        // If we still have no title, try to extract from Jina text
        if (!title && jinaText.length > 50) {
          const headingMatch = jinaText.match(/^#\s+(.+)$/m);
          const candidate = headingMatch?.[1]?.trim();
          if (candidate && !isGenericTitle(candidate)) title = candidate.slice(0, 80);
        }
      }
    }

    // Strip site name suffix from title
    if (title && siteName) {
      for (const sep of [" | ", " - ", " – ", " — "]) {
        const suffix = `${sep}${siteName}`;
        if (title.endsWith(suffix)) { title = title.slice(0, -suffix.length).trim(); break; }
      }
    }
    if (title && title.length > 80) title = title.slice(0, 80);

    // Slug fallback for title if still empty
    if (!title) title = extractSlugTitle(targetUrl);

    // Ensure imageUrl is absolute
    if (imageUrl && imageUrl.startsWith("//")) imageUrl = `https:${imageUrl}`;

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
