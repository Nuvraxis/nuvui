import "reflect-metadata";
import {
  Controller,
  type DynamicModule,
  Get,
  Header,
  Inject,
  Injectable,
  type MiddlewareConsumer,
  Module,
  type NestModule,
} from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import {
  McpModule,
  McpRegistry,
  McpStdioLogger,
  McpStdioServer,
} from "@nestjs/mcp";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { type Data, type Snapshots, site } from "./data";
import { type Limiter, limitRequests } from "./limit";
import { createTools, type Tool, ToolError } from "./tools";

export { tokensStartingWith } from "./tools";

/** How a call ended, for the counts. */
export type Outcome = "ok" | "not_found" | "error";

export interface ServerOptions {
  /** Called once for every tool call, with how it ended. */
  record?: (tool: string, outcome: Outcome) => void;
  /** Counts each HTTP request to /mcp, and says how long to wait when it's one too many. */
  limit?: Limiter;
  /** The docs kept for earlier releases, for an agent that asks for one. */
  snapshots?: Snapshots;
}

// Every tool only reads, the same data each time.
const readOnly = {
  readOnlyHint: true,
  idempotentHint: true,
  openWorldHint: false,
} as const;

const instructions = `This server answers questions about nuvui, an open source React component library for business software (@nuvui/react and its add-on packages). Everything here is read-only and public.

Before writing code with nuvui, call get_rules: it says what's different about the library and the rules that are easy to get wrong. Then find what you need with search_docs or list_components, and read its page with get_page before using it. A page has the component's parts, props, an example of each thing it does, its CSS variables and classes, and what it leaves to you for accessibility.

Every answer starts with the versions it describes, which are the latest releases unless you ask for another. Read the project's package.json first: if its @nuvui/react is older, pass that version to the tools that take one, and call get_changes with its @nuvui/* packages to see what came after them. Don't use a prop, part or token the project's version doesn't have.

In what comes back, a link to page:<id> is another page, for get_page. rule:<topic> is for get_rules, and tool:<name> is another tool here.

Before building a screen from nothing, look at list_blocks: a block is a screen built from the components, to copy and change.`;

// What the server answers from, given to its providers.
const SERVED = Symbol("served");
interface Served {
  data: Data;
  options: ServerOptions;
}

/** A tool's answer, and how it ended for the counts. A ToolError is the caller's to fix, and its words go back as they are. */
function answer(tool: Tool, input: unknown, options: ServerOptions) {
  try {
    const text = tool.run(input);
    options.record?.(tool.name, "ok");
    return text;
  } catch (error) {
    if (error instanceof ToolError) {
      options.record?.(tool.name, "not_found");
      return {
        content: [{ type: "text" as const, text: error.message }],
        isError: true,
      };
    }
    options.record?.(tool.name, "error");
    throw error;
  }
}

// The tools are built from the data, since some of their parameters list
// what's in it: the rule topics, the packages, the block categories. So
// they're registered as data, and not written as decorated methods.
@Injectable()
class NuvuiTools {
  constructor(
    @Inject(McpRegistry) registry: McpRegistry,
    @Inject(SERVED) { data, options }: Served,
  ) {
    for (const tool of createTools(data, options)) {
      registry.register({
        host: NuvuiTools,
        kind: "tool",
        name: tool.name,
        options: {
          description: tool.description,
          inputSchema: tool.parameters,
          annotations: { title: tool.title, ...readOnly },
        },
        handler: (input) => answer(tool, input, options),
      });
    }
  }
}

@Controller()
class HealthController {
  // For a probe: the process is up and answering.
  @Get("healthz")
  @Header("Content-Type", "text/plain; charset=utf-8")
  health() {
    return "ok";
  }
}

@Module({})
export class NuvuiModule implements NestModule {
  constructor(@Inject(SERVED) private readonly served: Served) {}

  /** The server, answering from `data`, at /mcp unless `http` is false. */
  static forRoot(
    data: Data,
    options: ServerOptions & { http?: boolean } = {},
  ): DynamicModule {
    const { http = true, ...served } = options;
    return {
      module: NuvuiModule,
      imports: [
        McpModule.forRoot({
          name: "nuvui",
          title: "nuvui",
          version: data.version,
          instructions,
          websiteUrl: site,
          path: http ? "mcp" : false,
          // Everything it serves is public, and it takes no credentials,
          // so a page on any site may call it from a browser.
          http: { allowedOrigins: false },
        }),
      ],
      controllers: http ? [HealthController] : [],
      providers: [
        { provide: SERVED, useValue: { data, options: served } },
        NuvuiTools,
      ],
    };
  }

  configure(consumer: MiddlewareConsumer) {
    const { limit } = this.served.options;
    if (limit) consumer.apply(limitRequests(limit)).forRoutes("mcp");
  }
}

/**
 * The server over Streamable HTTP, at /mcp, with a health check at
 * /healthz. Every tool only reads, so no request needs one before it: any
 * replica can answer any request, with nothing kept between them.
 */
export async function createHttpServer(data: Data, options: ServerOptions) {
  const app = await NestFactory.create<NestExpressApplication>(
    NuvuiModule.forRoot(data, options),
    { logger: ["error", "warn"] },
  );
  app.enableCors();
  return app;
}

/**
 * The server over stdio, until the client closes it. Standard output is
 * the protocol's, so the logs go to standard error.
 */
export async function serveStdio(data: Data, options: ServerOptions) {
  const logger = new McpStdioLogger();
  logger.setLogLevels(["error", "warn"]);
  const app = await NestFactory.createApplicationContext(
    NuvuiModule.forRoot(data, { ...options, http: false }),
    { logger },
  );
  await app.get(McpStdioServer).listen();
  await app.close();
}
