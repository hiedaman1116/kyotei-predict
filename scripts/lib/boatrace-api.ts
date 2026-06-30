import type { ProgramsResponse, PreviewsResponse, ResultsResponse } from "./types";

const BASE_URL = "https://boatraceopenapi.github.io";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`BoatraceOpenAPI fetch failed: ${url} -> ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// dateStr: "YYYYMMDD" 形式。省略時は "today" エンドポイントを使う
export function fetchPrograms(dateStr?: string): Promise<ProgramsResponse> {
  const path = dateStr
    ? `programs/v2/${dateStr.slice(0, 4)}/${dateStr}.json`
    : "programs/v2/today.json";
  return fetchJson(`${BASE_URL}/${path}`);
}

export function fetchPreviews(dateStr?: string): Promise<PreviewsResponse> {
  const path = dateStr
    ? `previews/v2/${dateStr.slice(0, 4)}/${dateStr}.json`
    : "previews/v2/today.json";
  return fetchJson(`${BASE_URL}/${path}`);
}

export function fetchResults(dateStr?: string): Promise<ResultsResponse> {
  const path = dateStr
    ? `results/v2/${dateStr.slice(0, 4)}/${dateStr}.json`
    : "results/v2/today.json";
  return fetchJson(`${BASE_URL}/${path}`);
}
