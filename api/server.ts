// Export a Vercel-compatible serverless function handler
export default async function handler(req: Request): Promise<Response> {
  try {
    // Create a standard Request from the Vercel incoming request
    const url = new URL(req.url);
    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
      headers[key] = value;
    });

    const serverRequest = new Request(url.toString(), {
      method: req.method,
      headers,
      body: req.method !== "GET" && req.method !== "HEAD" ? req.body : null,
    });

    // Delegate to TanStack Start's server handler
    const mod = await import("../dist/server/server.js");
    const server = mod.default;

    if (typeof server.fetch === "function") {
      return server.fetch(serverRequest);
    }

    // Fallback: if it's a createRequestHandler, use it directly
    if (typeof server === "function") {
      return server(serverRequest);
    }

    return new Response("Server handler not found", { status: 500 });
  } catch (error: any) {
    console.error("Vercel server error:", error);
    return new Response(
      error?.message || "Internal Server Error",
      { status: 500, headers: { "Content-Type": "text/plain" } }
    );
  }
}