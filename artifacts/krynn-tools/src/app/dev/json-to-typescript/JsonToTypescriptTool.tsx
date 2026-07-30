import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/ToolLayout';
import { Copy, Check, Code, FileCode } from 'lucide-react';

function toPascalCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^[a-z]/, (first) => first.toUpperCase()) || 'RootObject';
}

function jsonToTypeScript(obj: unknown, rootName = 'RootObject'): string {
  const interfaces: string[] = [];

  function generateType(value: unknown, name: string): string {
    if (value === null) return 'null';
    if (typeof value !== 'object') return typeof value;

    if (Array.isArray(value)) {
      if (value.length === 0) return 'any[]';
      const itemTypes = Array.from(new Set(value.map((item) => generateType(item, `${name}Item`))));
      return itemTypes.length === 1 ? `${itemTypes[0]}[]` : `(${itemTypes.join(' | ')})[]`;
    }

    const interfaceName = toPascalCase(name);
    const entries = Object.entries(value as Record<string, unknown>);
    const fields = entries.map(([key, val]) => {
      const isOptional = val === undefined || val === null;
      const cleanKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `"${key}"`;
      const typeStr = generateType(val, `${interfaceName}_${key}`);
      return `  ${cleanKey}${isOptional ? '?' : ''}: ${typeStr};`;
    });

    const code = `export interface ${interfaceName} {\n${fields.join('\n')}\n}`;
    if (!interfaces.includes(code)) {
      interfaces.push(code);
    }
    return interfaceName;
  }

  generateType(obj, rootName);
  return interfaces.reverse().join('\n\n');
}

function jsonToZod(obj: unknown, rootName = 'RootSchema'): string {
  const schemas: string[] = [];

  function generateZodSchema(value: unknown, name: string): string {
    if (value === null) return 'z.null()';
    if (typeof value === 'boolean') return 'z.boolean()';
    if (typeof value === 'number') return Number.isInteger(value) ? 'z.number().int()' : 'z.number()';
    if (typeof value === 'string') return 'z.string()';

    if (Array.isArray(value)) {
      if (value.length === 0) return 'z.array(z.unknown())';
      const itemSchema = generateZodSchema(value[0], `${name}Item`);
      return `z.array(${itemSchema})`;
    }

    if (typeof value === 'object') {
      const entries = Object.entries(value as Record<string, unknown>);
      const fields = entries.map(([key, val]) => {
        const cleanKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `"${key}"`;
        const valSchema = generateZodSchema(val, `${name}_${key}`);
        return `  ${cleanKey}: ${valSchema},`;
      });

      const schemaName = `${toPascalCase(name)}Schema`;
      const code = `export const ${schemaName} = z.object({\n${fields.join('\n')}\n});\n\nexport type ${toPascalCase(name)} = z.infer<typeof ${schemaName}>;`;
      schemas.push(code);
      return schemaName;
    }

    return 'z.unknown()';
  }

  generateZodSchema(obj, rootName);
  return `import { z } from 'zod';\n\n` + schemas.reverse().join('\n\n');
}

const sampleJson = `{
  "id": "usr_991823",
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "isActive": true,
  "role": "admin",
  "score": 98.5,
  "tags": ["developer", "subscriber"],
  "address": {
    "street": "123 Innovation Way",
    "city": "Tech City",
    "country": "USA"
  }
}`;

const defaultHowToUse = [
  'Paste your JSON payload into the input text area.',
  'Specify your Root Type Name (e.g., User, Order, Response).',
  'Toggle between TypeScript Interface and Zod Schema generation.',
  'Click Copy Code to copy your generated types directly.',
];

const defaultFaq = [
  { question: 'Does this converter support nested JSON objects?', answer: 'Yes! It recursively extracts nested objects into modular PascalCase interfaces or schemas.' },
  { question: 'Is my JSON uploaded to any server?', answer: 'No. All processing runs 100% locally in your browser for maximum security and privacy.' },
];

export default function JsonToTypescriptTool() {
  const [jsonInput, setJsonInput] = useState(sampleJson);
  const [rootName, setRootName] = useState('User');
  const [outputMode, setOutputMode] = useState<'ts' | 'zod'>('ts');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const generatedOutput = useMemo(() => {
    if (!jsonInput.trim()) {
      setError('');
      return '';
    }
    try {
      const parsed = JSON.parse(jsonInput);
      setError('');
      return outputMode === 'ts'
        ? jsonToTypeScript(parsed, rootName || 'RootObject')
        : jsonToZod(parsed, rootName || 'RootSchema');
    } catch (err) {
      setError((err as Error).message);
      return '';
    }
  }, [jsonInput, rootName, outputMode]);

  const handleCopy = () => {
    if (!generatedOutput) return;
    navigator.clipboard.writeText(generatedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="JSON to TypeScript & Zod Converter"
      subtitle="Convert JSON objects into clean TypeScript interfaces or Zod schemas instantly in your browser."
      howToUse={defaultHowToUse}
      faq={defaultFaq}
      relatedTools={[
        { name: 'JSON Formatter', slug: 'json-formatter', categorySlug: 'dev' },
        { name: 'JSON Validator', slug: 'json-validator', categorySlug: 'dev' },
        { name: 'CSV to JSON', slug: 'csv-to-json', categorySlug: 'dev' },
      ]}
      schema={{
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'JSON to TypeScript & Zod Converter',
        operatingSystem: 'Web Browser',
        applicationCategory: 'DeveloperApplication',
      }}
    >
      <div className="space-y-6">
        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-card border border-border">
          <div className="flex items-center gap-3">
            <label htmlFor="root-type-name" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Root Type Name:</label>
            <input
              id="root-type-name"
              type="text"
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              placeholder="RootObject"
              className="px-3 py-1.5 rounded-lg bg-muted border border-border text-sm font-mono focus:outline-none focus:border-primary w-40"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOutputMode('ts')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                outputMode === 'ts'
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              TypeScript Interface
            </button>
            <button
              onClick={() => setOutputMode('zod')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                outputMode === 'zod'
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              Zod Schema
            </button>
          </div>
        </div>

        {/* Editors Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input JSON */}
          <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/50">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Code size={14} className="text-primary" /> Input JSON
              </div>
              <button
                onClick={() => setJsonInput(sampleJson)}
                className="text-xs text-primary hover:underline font-medium"
              >
                Load Sample
              </button>
            </div>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder="Paste JSON here..."
              className="w-full h-[400px] p-4 bg-card font-mono text-sm resize-none focus:outline-none border-0"
            />
            {error && (
              <div className="p-3 bg-red-500/10 text-red-500 text-xs font-mono border-t border-red-500/20">
                ⚠️ Invalid JSON: {error}
              </div>
            )}
          </div>

          {/* Output TypeScript / Zod */}
          <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/50">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <FileCode size={14} className="text-primary" /> Generated {outputMode === 'ts' ? 'TypeScript Types' : 'Zod Schema'}
              </div>
              <button
                onClick={handleCopy}
                disabled={!generatedOutput}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-all disabled:opacity-50"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
            </div>
            <pre className="w-full h-[400px] p-4 bg-card font-mono text-sm overflow-auto text-foreground leading-relaxed select-all">
              <code>{generatedOutput || '// Generated types will appear here...'}</code>
            </pre>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
