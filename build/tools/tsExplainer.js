"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tsExplainerSchema = void 0;
exports.handleExplainTsError = handleExplainTsError;
const zod_1 = require("zod");
exports.tsExplainerSchema = {
    errorMessage: zod_1.z.string().describe("The raw TypeScript error output or error code"),
    codeContext: zod_1.z.string().optional().describe("The problematic TypeScript code block"),
};
function handleExplainTsError(args) {
    const { errorMessage, codeContext } = args;
    let category = "";
    let explanation = "";
    let solutions = [];
    if (errorMessage.includes("TS2322") || errorMessage.includes("is not assignable to type")) {
        category = "Type Mismatch (TS2322)";
        explanation = "You are assigning a value of one type to a variable or field defined with a conflicting type.";
        solutions = [
            "Verify the expected type interface definition.",
            "Check for optional vs required property mismatches.",
            "Use a type assertion (`value as TargetType`) only if you are certain of runtime compatibility.",
        ];
    }
    else if (errorMessage.includes("TS2339") || errorMessage.includes("does not exist on type")) {
        category = "Missing Property (TS2339)";
        explanation = "TypeScript cannot find the accessed property on the current object type definition.";
        solutions = [
            "Check for typos in the property name.",
            "If the object is a union type, narrow the type using `'prop' in obj` or type guards.",
            "Extend the underlying interface to include the missing field.",
        ];
    }
    else if (errorMessage.includes("TS2531") || errorMessage.includes("TS18048") || errorMessage.includes("possibly 'null'") || errorMessage.includes("possibly 'undefined'")) {
        category = "Null / Undefined Guard Missing";
        explanation = "TypeScript detected that the value could be missing at runtime before access.";
        solutions = [
            "Use optional chaining: `object?.property`",
            "Add an explicit guard: `if (!object) return;`",
            "Provide a fallback using nullish coalescing: `const value = object ?? defaultValue;`",
        ];
    }
    else {
        category = "General Type Diagnostic";
        explanation = "TypeScript compiler identified a structural constraint violation.";
        solutions = [
            "Inspect the inner-most error message at the end of the error trace.",
            "Ensure input parameter types match function expectations.",
        ];
    }
    const formatted = `## TypeScript Diagnostic Analysis

### 🔍 Error Overview
**Category:** ${category}
\`\`\`text
${errorMessage}
\`\`\`

${codeContext ? `### 📝 Code Context\n\`\`\`typescript\n${codeContext}\n\`\`\`\n` : ""}
### 💡 Explanation
${explanation}

### 🛠️ Recommended Fixes
${solutions.map((s) => `* ${s}`).join("\n")}
`;
    return { content: [{ type: "text", text: formatted }] };
}
