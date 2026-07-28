#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const formGenerator_js_1 = require("./tools/formGenerator.js");
const tsExplainer_js_1 = require("./tools/tsExplainer.js");
const shadcnInstaller_js_1 = require("./tools/shadcnInstaller.js");
const server = new mcp_js_1.McpServer({
    name: "react-ts-dev-tools",
    version: "1.0.0",
});
// Register Shadcn CLI Installer Tool
server.tool("get_shadcn_install_command", "Generates the exact Shadcn CLI command to install necessary UI components.", shadcnInstaller_js_1.shadcnInstallerSchema, async (args) => (0, shadcnInstaller_js_1.handleGetShadcnInstallCommands)(args));
// Register Form Generator Tool
server.tool("generate_react_form", "Generates fully typed, validated React components using React Hook Form, Zod, and Tailwind CSS.", formGenerator_js_1.formGeneratorSchema, async (args) => (0, formGenerator_js_1.handleGenerateForm)(args));
// Register TS Error Explainer Tool
server.tool("explain_typescript_error", "Analyzes TypeScript compiler errors and provides clear explanations with fix recommendations.", tsExplainer_js_1.tsExplainerSchema, async (args) => (0, tsExplainer_js_1.handleExplainTsError)(args));
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("React & TS Developer MCP Server started on stdio");
}
main().catch((error) => {
    console.error("Fatal server error:", error);
    process.exit(1);
});
