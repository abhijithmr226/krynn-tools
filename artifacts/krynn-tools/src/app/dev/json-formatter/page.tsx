import { getRelatedTools, getTool } from "@/lib/tools";
import JsonFormatterTool from "./JsonFormatterTool";
import { generateToolMetadata, generateToolSchema } from "@/lib/seo";


const tool = getTool("dev", "json-formatter")!;
const relatedTools = getRelatedTools(tool, 4).map((t) => ({
  name: t.name,
  slug: t.slug,
  categorySlug: t.categorySlug,
}));


const schema = generateToolSchema(tool);

export default function JsonFormatterPage() {
  return (
    <JsonFormatterTool
      title="JSON Formatter and Validator — Free, No Upload"
      subtitle="Format, validate, and beautify JSON in your browser. No server upload."
      howToUse={[
        "Paste your JSON data into the input textarea or type it directly.",
        "Choose your preferred indent size (2 spaces, 4 spaces, or tabs) and click Format.",
        "Copy the formatted output or click Minify to compress it into a single line.",
      ]}
      faq={[
        { question: "What is a JSON formatter?", answer: "A JSON formatter is a tool that takes raw or minified JSON data and adds proper indentation and line breaks to make it readable and structured." },
        { question: "Is my JSON data sent to a server?", answer: "No. All formatting happens locally in your browser. Your JSON data never leaves your device." },
        { question: "What does 'minify JSON' mean?", answer: "Minifying JSON removes all unnecessary whitespace, line breaks, and indentation, producing the smallest possible JSON string." },
        { question: "Does this tool validate JSON?", answer: "Yes. If your JSON has syntax errors, the formatter will display an error message indicating the exact issue so you can fix it." },
        { question: "Is it safe to paste sensitive JSON into this tool?", answer: "Yes. Since everything runs client-side, your JSON is never transmitted, stored, or logged. You can safely format API keys or JWTs without privacy concerns." },
      ]}
      relatedTools={relatedTools}
      schema={schema}
      completeGuide={[
        {
          heading: "Why Use a Client-Side JSON Formatter and Validator?",
          body: [
            "Most online JSON formatters — including JSONLint.com and JSONFormatter.org — upload your data to a server for processing. If you are working with API credentials, JWT tokens, or any data containing sensitive information, that data is transmitted over the network.",
            "Krynn Tools processes JSON entirely in your browser. Paste even the most sensitive payload and format it without worrying about where the data is being sent. Validation errors are caught and displayed inline with line numbers.",
            "The tool also offers formatting (pretty-print with customizable indentation), minification (strip all whitespace for production), and real-time error detection — all without a single network request.",
          ],
        },
        {
          heading: "Best Free JSON Formatter for Developers",
          body: [
            "Whether you are debugging an API response, preparing configuration files, or teaching JSON syntax, this tool handles it all. Unlike VS Code extensions that require an editor open, this runs in any browser — great for quick checks on any machine.",
            "There are no limits on input length, no signup requirements, and no server-side logging. Format as much JSON as you need, as often as you need.",
          ],
        },
      ]}
    />
  );
}
