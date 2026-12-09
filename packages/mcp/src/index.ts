#!/usr/bin/env node
// @ts-nocheck — MCP SDK + Zod can exceed TS instantiation depth.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { TIMS, TIM_CODES, dualOf, relationOf, type TimCode } from "@socion/domain";
import { z } from "zod";

function asTim(code: string): TimCode {
  if ((TIM_CODES as readonly string[]).includes(code)) return code as TimCode;
  throw new Error(`Unknown TIM ${code}. Use one of: ${TIM_CODES.join(", ")}`);
}

const server = new McpServer({ name: "socion", version: "0.1.0" });

server.tool("socion_list_tims", "List the 16 classical Model A types (TIM codes, names, quadras).", async () => ({
  content: [
    {
      type: "text",
      text: JSON.stringify(
        TIM_CODES.map((code) => ({
          code,
          name: TIMS[code].name,
          nickname: TIMS[code].nickname,
          western: TIMS[code].western,
          quadra: TIMS[code].quadra,
        })),
      ),
    },
  ],
}));

server.tool(
  "socion_get_tim",
  "Get one TIM: Model A stack, strengths, and summary.",
  { code: z.string() },
  async ({ code }) => {
    const tim = TIMS[asTim(code)];
    return { content: [{ type: "text", text: JSON.stringify(tim) }] };
  },
);

server.tool(
  "socion_relation",
  "Classical intertype relation from one TIM toward another.",
  { from: z.string(), to: z.string() },
  async ({ from, to }) => {
    const rel = relationOf(asTim(from), asTim(to));
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ from, to, dualOfFrom: dualOf(asTim(from)), ...rel }),
        },
      ],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

void main();
