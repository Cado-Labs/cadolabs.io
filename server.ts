import { createRequestHandler, type ServerBuild } from "react-router";
// @ts-ignore the file appears after `npm run build`
import * as build from "./build/server/index.js";
import type { AppEnv } from "./types/env";

const handleRequest = createRequestHandler(build as unknown as ServerBuild, "production");

// Static files are served by Workers Static Assets before this code runs (see "assets" in wrangler.jsonc)
export default {
  async fetch(request, env, ctx) {
    try {
      return await handleRequest(request, { cloudflare: { env, ctx } });
    } catch (error) {
      console.error(error);

      return new Response("Internal Error", { status: 500 });
    }
  },
} satisfies ExportedHandler<AppEnv>;
