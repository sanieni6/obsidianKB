import MiniSearch from "minisearch";
import type { SearchBoost } from "../types/config.js";
import type { SearchDocument } from "./indexer.js";

export interface SearchFilters {
  section?: string;
  tags?: string[];
  status?: string;
  limit?: number;
}

export interface SearchResult {
  path: string;
  title: string;
  tags: string[];
  status: string;
  score: number;
  preview: string;
}

export function buildSearchEngine(docs: SearchDocument[], boost: SearchBoost): MiniSearch<SearchDocument> {
  const miniSearch = new MiniSearch<SearchDocument>({
    fields: ["title", "tags", "body"],
    storeFields: ["path", "title", "section", "tags", "status", "body"],
    searchOptions: {
      boost: {
        title: boost.title,
        tags: boost.tags,
        body: boost.body
      },
      prefix: true,
      fuzzy: 0.2
    }
  });

  miniSearch.addAll(docs);
  return miniSearch;
}

export function searchDocuments(
  engine: MiniSearch<SearchDocument>,
  query: string,
  filters: SearchFilters
): SearchResult[] {
  const rawResults = engine.search(query, {
    prefix: true,
    fuzzy: 0.2
  });

  const filtered = rawResults.filter((result) => {
    if (filters.section && result.section !== filters.section) {
      return false;
    }

    if (filters.status && result.status !== filters.status) {
      return false;
    }

    if (filters.tags?.length) {
      const resultTags = String(result.tags ?? "")
        .split(/\s+/)
        .filter(Boolean);
      return filters.tags.every((tag) => resultTags.includes(tag));
    }

    return true;
  });

  return filtered.slice(0, filters.limit ?? 10).map((result) => ({
    path: String(result.path),
    title: String(result.title),
    tags: String(result.tags)
      .split(/\s+/)
      .filter(Boolean),
    status: String(result.status),
    score: result.score,
    preview: String(result.body).slice(0, 300)
  }));
}
