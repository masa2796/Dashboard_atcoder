import { TableResponse } from "./types";

export async function fetchTable(params: {
  type?: string;
  q?: string;
  status?: string;
  limit?: number;
}): Promise<TableResponse> {
  const searchParams = new URLSearchParams();
  if (params.type) searchParams.set("type", params.type);
  if (params.q) searchParams.set("q", params.q);
  if (params.status) searchParams.set("status", params.status);
  if (params.limit) searchParams.set("limit", String(params.limit));

  const res = await fetch(`/api/table?${searchParams.toString()}`, {
    next: { revalidate: 30 }
  });
  if (!res.ok) {
    throw new Error("Failed to load table data");
  }
  return res.json();
}
