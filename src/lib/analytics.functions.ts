import { createServerFn } from "@tanstack/react-start";

/**
 * Chama a edge function `read-analytics` do site Kerolay Chaves.
 * Contrato:
 *   POST <SITE_ANALYTICS_URL>
 *   Headers: x-api-token: <ANALYTICS_API_TOKEN>
 *   Body:    { type, period: "7d"|"30d"|"90d"|"all", source?, limit? }
 *   Resp:    { data: ... } ou { error: ... }
 */
export const callAnalytics = createServerFn({ method: "POST" })
  .inputValidator((input: { type: string; params?: Record<string, unknown> }) => input)
  .handler(async ({ data }): Promise<any> => {
    const url = process.env.SITE_ANALYTICS_URL;
    const token = process.env.ANALYTICS_API_TOKEN;
    if (!url || !token) {
      throw new Error("SITE_ANALYTICS_URL ou ANALYTICS_API_TOKEN não configurados");
    }

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-token": token,
      },
      body: JSON.stringify({ type: data.type, ...(data.params ?? {}) }),
    });

    const text = await res.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = { raw: text };
    }

    if (!res.ok) {
      const errVal =
        parsed && typeof parsed === "object" && "error" in (parsed as Record<string, unknown>)
          ? (parsed as Record<string, unknown>).error
          : null;
      throw new Error(errVal ? String(errVal) : `read-analytics retornou ${res.status}`);
    }

    if (parsed && typeof parsed === "object" && "data" in (parsed as Record<string, unknown>)) {
      return (parsed as { data: unknown }).data;
    }
    return parsed;
  });
