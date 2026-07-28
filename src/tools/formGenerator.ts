import { z } from "zod";

export const formGeneratorSchema = {
    formName: z.string().describe("Component name (e.g., UserLoginForm)"),
    fields: z.array(
        z.object({
            name: z.string().describe("Field key in state"),
            label: z.string().describe("Human-readable label"),
            type: z.enum(["text", "email", "password", "number", "select", "checkbox"]),
            placeholder: z.string().optional().describe("Input placeholder text"),
            description: z.string().optional().describe("Helper description text below the input"),
            required: z.boolean().default(true),
            options: z.array(z.string()).optional().describe("Options list if type is select"),
        })
    ).describe("Array of form fields"),
};

export function handleGenerateForm(args: {
    formName: string;
    fields: Array<{
        name: string;
        label: string;
        type: string;
        placeholder?: string;
        description?: string;
        required?: boolean;
        options?: string[];
    }>;
}) {
    const { formName, fields } = args;

    // Track which Shadcn primitives need to be imported
    const hasSelect = fields.some((f) => f.type === "select");
    const hasCheckbox = fields.some((f) => f.type === "checkbox");
    const hasInput = fields.some((f) => ["text", "email", "password", "number"].includes(f.type));

    // Build Zod validation schema definition
    const zodSchemaFields = fields
        .map((f) => {
            let schemaStr = "z.string()";
            if (f.type === "email") schemaStr += ".email('Invalid email address')";
            if (f.type === "number") schemaStr = "z.number({ required_error: 'Required' })";
            if (f.type === "checkbox") schemaStr = "z.boolean().default(false)";

            if (!f.required && f.type !== "checkbox") {
                schemaStr += ".optional()";
            } else if (f.required && f.type !== "checkbox" && f.type !== "number") {
                schemaStr += ".min(1, 'Required field')";
            }

            return `  ${f.name}: ${schemaStr},`;
        })
        .join("\n");

    // Build Shadcn FormField elements
    const jsxFields = fields
        .map((f) => {
            const descriptionJsx = f.description
                ? `\n          <FormDescription>${f.description}</FormDescription>`
                : "";

            if (f.type === "checkbox") {
                return `    <FormField
      control={form.control}
      name="${f.name}"
      render={({ field }) => (
        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
          <FormControl>
            <Checkbox
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </FormControl>
          <div className="space-y-1 leading-none">
            <FormLabel>${f.label}</FormLabel>${descriptionJsx}
          </div>
        </FormItem>
      )}
    />`;
            }

            if (f.type === "select") {
                const selectOptions = (f.options || [])
                    .map((opt) => `            <SelectItem value="${opt}">${opt}</SelectItem>`)
                    .join("\n");

                return `    <FormField
      control={form.control}
      name="${f.name}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>${f.label}</FormLabel>
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="${f.placeholder || "Select an option"}" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
${selectOptions}
            </SelectContent>
          </Select>${descriptionJsx}
          <FormMessage />
        </FormItem>
      )}
    />`;
            }

            // Default Input fields (text, email, password, number)
            const valueAsNumberAttr =
                f.type === "number"
                    ? `\n                onChange={(e) => field.onChange(e.target.valueAsNumber)}`
                    : "";

            return `    <FormField
      control={form.control}
      name="${f.name}"
      render={({ field }) => (
        <FormItem>
          <FormLabel>${f.label}</FormLabel>
          <FormControl>
            <Input
              type="${f.type}"
              placeholder="${f.placeholder || ""}"
              {...field}${valueAsNumberAttr}
            />
          </FormControl>${descriptionJsx}
          <FormMessage />
        </FormItem>
      )}
    />`;
        })
        .join("\n\n");

    // Dynamic import statements for components actually used
    const componentImports = [
        `import { Button } from "@/components/ui/button";`,
        `import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";`,
        hasInput ? `import { Input } from "@/components/ui/input";` : "",
        hasSelect
            ? `import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";`
            : "",
        hasCheckbox ? `import { Checkbox } from "@/components/ui/checkbox";` : "",
    ]
        .filter(Boolean)
        .join("\n");

    const generatedCode = `"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

${componentImports}

const ${formName}Schema = z.object({
${zodSchemaFields}
});

export type ${formName}Values = z.infer<typeof ${formName}Schema>;

export function ${formName}() {
  const form = useForm<${formName}Values>({
    resolver: zodResolver(${formName}Schema),
    defaultValues: {
${fields.map((f) => `      ${f.name}: ${f.type === "checkbox" ? "false" : '""'},`).join("\n")}
    },
  });

  function onSubmit(values: ${formName}Values) {
    console.log("Form values:", values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-md mx-auto p-6 border rounded-xl shadow-sm">
        <h2 className="text-xl font-bold tracking-tight">${formName}</h2>
        
${jsxFields}

        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
          {form.formState.isSubmitting ? "Submitting..." : "Submit"}
        </Button>
      </form>
    </Form>
  );
}`;

    return { content: [{ type: "text" as const, text: generatedCode }] };
}