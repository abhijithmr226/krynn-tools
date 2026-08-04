import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { tools, categories } from '../src/lib/tools.js';
import { toolkits } from '../src/lib/toolkits.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const BASE_URL = 'https://www.krynntools.online';

function generateLlmsFull() {
  let content = `# Krynn Tools — Full AI & Developer Knowledge Base Specification

> Krynn Tools is a privacy-first collection of 140+ browser-based web tools for PDF manipulation, image processing, developer utilities, web design generators, calculators, and AI prompt engineering.
> **Privacy Guarantee:** All tools execute 100% client-side in local browser memory using WebAssembly and Web APIs. Files and user inputs are never uploaded to remote servers.

---

## 🛠️ Complete Category Directory

`;

  categories.forEach((cat) => {
    content += `### ${cat.name} (${cat.slug})\n`;
    content += `${cat.description}\n\n`;

    const catTools = tools.filter((t) => t.categorySlug === cat.slug);
    catTools.forEach((t) => {
      content += `#### [${t.name}](${BASE_URL}/${t.categorySlug}/${t.slug})\n`;
      content += `- **Description:** ${t.description}\n`;
      content += `- **Privacy Model:** 100% Client-side browser execution (zero server upload).\n`;
      if (t.prerender?.steps) {
        content += `- **Usage Steps:** ${t.prerender.steps.join(' → ')}\n`;
      }
      content += `\n`;
    });
  });

  content += `---\n\n## ⭐ Curated Toolkits & Collections\n\n`;

  toolkits.forEach((tk) => {
    content += `### [${tk.name}](${BASE_URL}/toolkit/${tk.slug})\n`;
    content += `${tk.description}\n`;
    content += `**Included Tools:** ${tk.toolSlugs.map((s) => `${BASE_URL}/${tools.find((t) => t.slug === s)?.categorySlug || 'tool'}/${s}`).join(', ')}\n\n`;
  });

  const outputPath = path.join(rootDir, 'public', 'llms-full.txt');
  fs.writeFileSync(outputPath, content, 'utf-8');
  console.log(`✓ Generated llms-full.txt with ${tools.length} tool specifications at ${outputPath}`);

  const buildPath = path.join(rootDir, 'dist', 'public', 'llms-full.txt');
  if (fs.existsSync(path.join(rootDir, 'dist', 'public'))) {
    fs.writeFileSync(buildPath, content, 'utf-8');
    console.log(`✓ Copied llms-full.txt to build directory`);
  }
}

generateLlmsFull();
