/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */
import { handleTasks } from "./routes/tasks";
import { json } from "./utils/response";


export default {
  async fetch(request: Request, env: any): Promise<Response> {
    const url = new URL(request.url);

    // 🔐 API Key Protection
    const apiKey = request.headers.get("x-api-key");

    if (
      url.pathname.startsWith("/tasks") ||
      url.pathname.startsWith("/preferences") ||
      url.pathname.startsWith("/ai")
    ) {
      if (apiKey !== env.API_KEY) {
        return new Response(
          JSON.stringify({ error: "Unauthorized" }),
          {
            status: 401,
            headers: { "Content-Type": "application/json" }
          }
        );
      }

      return handleTasks(request, env);
    }

    // 🌐 Serve Frontend
    if (url.pathname === "/" || url.pathname.startsWith("/index")) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not Found", { status: 404 });
  },
};