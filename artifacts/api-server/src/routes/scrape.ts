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
          "Mozilla/5.0 (compatible; OutfitPlannerBot/1.0; +https://replit.com)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
      signal: AbortSignal.timeout(8000),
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

    const imageUrl =
      getMeta("og:image") ||
      getMeta("twitter:image") ||
      getMeta("twitter:image:src") ||
      null;

    const rawTitle =
      getMeta("og:title") ||
      getMeta("twitter:title") ||
      (() => {
        const m = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        return m?.[1]?.trim() || null;
      })();

    const siteName =
      getMeta("og:site_name") || null;

    // Clean title — remove site name suffix
    let title = rawTitle;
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

    // Attempt brand from hostname
    const hostname = new URL(targetUrl).hostname.replace(/^www\./, "");
    const brandFromHost = hostname.split(".")[0];
    const brand = siteName || (brandFromHost ? capitalize(brandFromHost) : null);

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
