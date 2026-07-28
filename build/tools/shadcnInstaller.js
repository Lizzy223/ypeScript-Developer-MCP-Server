"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shadcnInstallerSchema = void 0;
exports.handleGetShadcnInstallCommands = handleGetShadcnInstallCommands;
const zod_1 = require("zod");
exports.shadcnInstallerSchema = {
    components: zod_1.z
        .array(zod_1.z.enum(["form", "input", "select", "checkbox", "button", "textarea", "card", "dialog"]))
        .describe("List of Shadcn UI components needed"),
    packageManager: zod_1.z
        .enum(["npm", "pnpm", "bun", "yarn"])
        .default("npm")
        .describe("Package manager to use"),
};
function handleGetShadcnInstallCommands(args) {
    const { components, packageManager = "npm" } = args;
    // Deduplicate and ensure 'form' is present if other form fields are included
    const uniqueComponents = Array.from(new Set([...components, "form", "button"]));
    const componentsList = uniqueComponents.join(" ");
    const runner = {
        npm: "npx",
        pnpm: "pnpm dlx",
        bun: "bunx --bun",
        yarn: "npx",
    }[packageManager];
    const command = `${runner} shadcn@latest add ${componentsList}`;
    const responseText = `### Shadcn UI Installation Command

Run the following command in your project root to install all required form primitives:

\`\`\`bash
${command}
\`\`\`

**Included Components:** ${uniqueComponents.map((c) => `\`${c}\``).join(", ")}
`;
    return { content: [{ type: "text", text: responseText }] };
}
