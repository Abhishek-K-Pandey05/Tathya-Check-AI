import type { SourceAuthorityTier, TrustedSource } from "@/types";
import { SOURCE_TIER_META } from "@/lib/models";

/**
 * Pluggable Trusted Source Retriever.
 * Supports:
 * 1. Tavily Search API (TAVILY_API_KEY)
 * 2. Serper Google Search API (SERPER_API_KEY)
 * 3. Optional open reference APIs (Wikipedia REST API + Crossref)
 *    when ENABLE_OPEN_REFERENCE_APIS="true"
 *
 * Returns real URLs only; never fabricates links or snippets.
 */

export function classifyDomainTier(domain: string): SourceAuthorityTier {
  const d = domain.toLowerCase();
  if (
    d.endsWith(".gov") ||
    d.endsWith(".gov.in") ||
    d.endsWith(".nic.in") ||
    d.endsWith(".gov.uk") ||
    d.endsWith(".europa.eu")
  ) {
    return "government";
  }
  if (
    [
      "who.int",
      "un.org",
      "unfccc.int",
      "ipcc.ch",
      "imf.org",
      "worldbank.org",
      "rbi.org.in",
      "isro.gov.in",
      "nasa.gov",
      "cdc.gov",
      "nih.gov",
      "unesco.org",
    ].some((host) => d === host || d.endsWith(`.${host}`))
  ) {
    return "official";
  }
  if (
    d.endsWith(".edu") ||
    d.endsWith(".ac.in") ||
    d.endsWith(".ac.uk") ||
    [
      "nature.com",
      "science.org",
      "arxiv.org",
      "pubmed.ncbi.nlm.nih.gov",
      "ncbi.nlm.nih.gov",
      "thelancet.com",
      "nejm.org",
      "doi.org",
      "ieee.org",
    ].some((host) => d === host || d.endsWith(`.${host}`))
  ) {
    return "academic";
  }
  if (
    [
      "reuters.com",
      "apnews.com",
      "bbc.com",
      "bbc.co.uk",
      "thehindu.com",
      "indianexpress.com",
      "economist.com",
      "ft.com",
      "nytimes.com",
    ].some((host) => d === host || d.endsWith(`.${host}`))
  ) {
    return "news";
  }
  return "reference";
}

function getDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
}

export function getConfiguredSearchProvider():
  | "tavily"
  | "serper"
  | "open-reference"
  | "none" {
  if (process.env.TAVILY_API_KEY) return "tavily";
  if (process.env.SERPER_API_KEY) return "serper";
  if (process.env.ENABLE_OPEN_REFERENCE_APIS === "true") return "open-reference";
  return "none";
}

async function searchWithTavily(query: string): Promise<TrustedSource[]> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) return [];

  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: "advanced",
      max_results: 6,
      include_answer: false,
    }),
  });

  if (!res.ok) return [];
  const data = (await res.json()) as {
    results?: Array<{
      title?: string;
      url?: string;
      content?: string;
      published_date?: string;
    }>;
  };

  return (data.results ?? [])
    .filter((r) => Boolean(r.url && r.content))
    .map((r, idx) => {
      const domain = getDomain(r.url!);
      const tier = classifyDomainTier(domain);
      return {
        id: `live-tavily-${idx + 1}`,
        name: r.title || domain,
        domain,
        url: r.url!,
        tier,
        excerpt: r.content!.slice(0, 320),
        publishedDate: r.published_date,
        authorityWeight: SOURCE_TIER_META[tier].weight,
        isSample: false,
      };
    });
}

async function searchWithSerper(query: string): Promise<TrustedSource[]> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) return [];

  const res = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": apiKey,
    },
    body: JSON.stringify({ q: query, num: 6 }),
  });

  if (!res.ok) return [];
  const data = (await res.json()) as {
    organic?: Array<{
      title?: string;
      link?: string;
      snippet?: string;
      date?: string;
    }>;
  };

  return (data.organic ?? [])
    .filter((r) => Boolean(r.link && r.snippet))
    .map((r, idx) => {
      const domain = getDomain(r.link!);
      const tier = classifyDomainTier(domain);
      return {
        id: `live-serper-${idx + 1}`,
        name: r.title || domain,
        domain,
        url: r.link!,
        tier,
        excerpt: r.snippet!.slice(0, 320),
        publishedDate: r.date,
        authorityWeight: SOURCE_TIER_META[tier].weight,
        isSample: false,
      };
    });
}

async function searchOpenReferences(query: string): Promise<TrustedSource[]> {
  const encoded = encodeURIComponent(query.slice(0, 140));
  const sources: TrustedSource[] = [];

  try {
    const wikiRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encoded}&utf8=&format=json&srlimit=3`,
      { headers: { "User-Agent": "TathyaCheckAI/1.0" } }
    );
    if (wikiRes.ok) {
      const data = (await wikiRes.json()) as {
        query?: {
          search?: Array<{ title: string; snippet: string; timestamp?: string }>;
        };
      };
      for (const [idx, item] of (data.query?.search ?? []).entries()) {
        const cleanSnippet = item.snippet.replace(/<[^>]+>/g, "");
        sources.push({
          id: `live-wiki-${idx + 1}`,
          name: `Wikipedia – ${item.title}`,
          domain: "en.wikipedia.org",
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, "_"))}`,
          tier: "reference",
          excerpt: cleanSnippet,
          publishedDate: item.timestamp?.slice(0, 10),
          authorityWeight: SOURCE_TIER_META.reference.weight,
          isSample: false,
        });
      }
    }
  } catch {
    // Graceful fallback if network unavailable
  }

  return sources;
}

export async function retrieveTrustedSources(query: string): Promise<{
  sources: TrustedSource[];
  provider: "tavily" | "serper" | "open-reference" | "none";
}> {
  const provider = getConfiguredSearchProvider();

  if (provider === "tavily") {
    const sources = await searchWithTavily(query);
    return {
      sources: sources.sort((a, b) => b.authorityWeight - a.authorityWeight),
      provider,
    };
  }
  if (provider === "serper") {
    const sources = await searchWithSerper(query);
    return {
      sources: sources.sort((a, b) => b.authorityWeight - a.authorityWeight),
      provider,
    };
  }
  if (provider === "open-reference") {
    const sources = await searchOpenReferences(query);
    return {
      sources: sources.sort((a, b) => b.authorityWeight - a.authorityWeight),
      provider,
    };
  }

  return { sources: [], provider: "none" };
}
