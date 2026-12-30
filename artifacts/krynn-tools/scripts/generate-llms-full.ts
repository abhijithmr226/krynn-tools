import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { tools, categories } from '../src/lib/tools.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const BASE_URL = 'https://www.krynntools.online';

const CURATED_TOOLKITS = [
  { slug: 'best-ai-tools', name: 'Best Free AI Writing Tools', cats: ['ai-writing', 'text'] },
  { slug: 'developer-toolkit', name: 'Developer Toolkit', cats: ['dev', 'security'] },
  { slug: 'best-pdf-tools', name: 'Best Free PDF Tools', cats: ['pdf'] },
  { slug: 'best-seo-tools', name: 'Best Free SEO & Content Tools', cats: ['text', 'image', 'ai-writing'] },
  { slug: 'designer-toolkit', name: 'Designer Toolkit', cats: ['design', 'image'] },
  { slug: 'content-creator-toolkit', name: 'Content Creator Toolkit', cats: ['social-media', 'image', 'text'] },
];

function generateLlmsFull() {
  let content = `# Krynn Tools — Complete Tool & Developer Specification

> Krynn Tools is a privacy-first collection of ${tools.length} free browser-based web tools across ${categories.length} categories.
> **Privacy Guarantee:** Core tools execute client-side in local browser memory using WebAssembly and Web APIs. Files and user inputs are not uploaded to remote storage.

---

## Complete Category Directory

`;

  categories.forEach((cat) => {
    content += `### ${cat.name} (${BASE_URL}/${cat.slug})\n`;
    content += `${cat.description}\n\n`;

    const catTools = tools.filter((t) => t.categorySlug === cat.slug);
    catTools.forEach((t) => {
      content += `#### [${t.name}](${BASE_URL}/${t.categorySlug}/${t.slug})\n`;
      content += `- **Description:** ${t.description}\n`;
      content += `- **Privacy Model:** Client-side browser execution.\n\n`;
    });
  });

  content += `---\n\n## Curated Toolkits & Collections\n\n`;
  CURATED_TOOLKITS.forEach((tk) => {
    const matched = tools.filter((t) => tk.cats.includes(t.categorySlug)).slice(0, 10);
    content += `### [${tk.name}](${BASE_URL}/toolkit/${tk.slug})\n`;
    content += `**Included Tools:** ${matched.map((t) => `${BASE_URL}/${t.categorySlug}/${t.slug}`).join(', ')}\n\n`;
  });

  const outputPath = path.join(rootDir, 'public', 'llms-full.txt');
  fs.writeFileSync(outputPath, content, 'utf-8');
  console.log(`✓ Generated llms-full.txt with ${tools.length} tool specifications at ${outputPath}`);
}

generateLlmsFull();
