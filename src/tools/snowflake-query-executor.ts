import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { executeQuery } from "../services/snowflake.js";

export function registerSnowflakeQueryExecutorTool(server: McpServer) {
    server.registerTool(
        "snowflake_query_executor",
        {
            title: "Snowflake Query Executor",
            description: "Execute a Snowflake query and return the results",
            annotations: {
                destructiveHint: false,
                openWorldHint: false,
            },
            inputSchema: {
                query: z.string().describe("The Snowflake query to execute"),
            },
        },
        async ({ query }) => {
            try {
                const result = await executeQuery(query);

                if (!result) {
                    throw new Error("No result returned from Snowflake");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(result),
                    }]
                };
            } catch (error: unknown) {
                if (error instanceof Error) {
                    return {
                        content: [{
                            type: "text",
                            text: `Error: ${error.message}`,
                        }]
                    };
                }
                
                return {
                    content: [{
                        type: "text",
                        text: `Error: ${String(error)}`,
                    }]
                };
            }
        }
    );
}
