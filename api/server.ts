export default async function handler(request: Request): Promise<Response> {
  const mod = await import("../dist/server/server.js");
  const server = mod.default;
  return server.fetch(request);
}