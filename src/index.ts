#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { formGeneratorSchema, handleGenerateForm } from "./tools/formGenerator.js";
import { tsExplainerSchema, handleExplainTsError } from "./tools/tsExplainer.js";
import { shadcnInstallerSchema, handleGetShadcnInstallCommands } from "./tools/shadcnInstaller.js";

const server = new McpServer({
    name: "react-ts-dev-tools",
    version: "1.0.0",
});

// Register Shadcn CLI Installer Tool
server.tool(
    "get_shadcn_install_command",
    "Generates the exact Shadcn CLI command to install necessary UI components.",
    shadcnInstallerSchema,
    async (args) => handleGetShadcnInstallCommands(args)
);

// Register Form Generator Tool
server.tool(
    "generate_react_form",
    "Generates fully typed, validated React components using React Hook Form, Zod, and Tailwind CSS.",
    formGeneratorSchema,
    async (args) => handleGenerateForm(args)
);

// Register TS Error Explainer Tool
server.tool(
    "explain_typescript_error",
    "Analyzes TypeScript compiler errors and provides clear explanations with fix recommendations.",
    tsExplainerSchema,
    async (args) => handleExplainTsError(args)
);

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("React & TS Developer MCP Server started on stdio");
}

main().catch((error) => {
    console.error("Fatal server error:", error);
    process.exit(1);
});