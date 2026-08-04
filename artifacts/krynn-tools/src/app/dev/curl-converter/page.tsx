import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Copy, Check, Code } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'curl-converter' && t.categorySlug === 'dev')!;

const SAMPLE_CURL = `curl -X POST https://api.example.com/v1/data \\
  -H "Authorization: Bearer my_secret_token_123" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Krynn Tools", "status": "active"}'`;

function parseCurl(curlString: string) {
  let method = 'GET';
  let url = '';
  const headers: Record<string, string> = {};
  let body = '';

  const cleanCurl = curlString.replace(/\\\n/g, ' ').replace(/\s+/g, ' ').trim();
  
  // Extract URL
  const urlMatch = cleanCurl.match(/curl\s+(?:-[XHhd]\s+[^\s]+\s+)*['"]?([^'"]+https?:\/\/[^\s'"]+|https?:\/\/[^\s'"]+)/i);
  if (urlMatch) {
    url = urlMatch[1].replace(/['"]/g, '');
  } else {
    const rawUrl = cleanCurl.split(/\s+/).find(part => part.startsWith('http://') || part.startsWith('https://'));
    if (rawUrl) url = rawUrl.replace(/['"]/g, '');
  }

  // Extract Method
  const methodMatch = cleanCurl.match(/-X\s+([A-Z]+)/i);
  if (methodMatch) {
    method = methodMatch[1].toUpperCase();
  } else if (cleanCurl.includes('-d ') || cleanCurl.includes('--data')) {
    method = 'POST';
  }

  // Extract Headers
  const headerMatches = cleanCurl.matchAll(/-H\s+['"]([^'"]+)['"]/gi);
  for (const match of headerMatches) {
    const [key, ...valParts] = match[1].split(':');
    if (key && valParts.length > 0) {
      headers[key.trim()] = valParts.join(':').trim();
    }
  }

  // Extract Data
  const dataMatch = cleanCurl.match(/(?:--data|-d)\s+['"]([^'"]+)['"]/i) || cleanCurl.match(/(?:--data|-d)\s+([^\s]+)/i);
  if (dataMatch) {
    body = dataMatch[1];
  }

  return { method, url: url || 'https://api.example.com/v1/resource', headers, body };
}

export default function CurlConverterPage() {
  const [curlInput, setCurlInput] = useState(SAMPLE_CURL);
  const [lang, setLang] = useState<'fetch' | 'axios' | 'python' | 'go' | 'rust'>('fetch');
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseCurl(curlInput), [curlInput]);

  const generatedCode = useMemo(() => {
    const { method, url, headers, body } = parsed;

    if (lang === 'fetch') {
      const headerStr = Object.keys(headers).length > 0
        ? `\n    headers: ${JSON.stringify(headers, null, 6).replace(/}$/, '    }')},`
        : '';
      const bodyStr = body ? `\n    body: ${body.startsWith('{') ? `JSON.stringify(${body})` : `'${body}'`},` : '';
      return `const response = await fetch('${url}', {\n  method: '${method}',${headerStr}${bodyStr}\n});\nconst data = await response.json();\nconsole.log(data);`;
    }

    if (lang === 'axios') {
      const headerObj = Object.keys(headers).length > 0 ? `, {\n  headers: ${JSON.stringify(headers, null, 4)}\n}` : '';
      if (method === 'GET') {
        return `import axios from 'axios';\n\nconst { data } = await axios.get('${url}'${headerObj});\nconsole.log(data);`;
      }
      return `import axios from 'axios';\n\nconst { data } = await axios.${method.toLowerCase()}('${url}', ${body || '{}'}${headerObj});\nconsole.log(data);`;
    }

    if (lang === 'python') {
      const headerStr = Object.keys(headers).length > 0 ? `\nheaders = ${JSON.stringify(headers, null, 4)}` : 'headers = {}';
      const bodyStr = body ? `\npayload = ${body}` : '';
      const reqCall = body ? `requests.${method.toLowerCase()}("${url}", json=payload, headers=headers)` : `requests.${method.toLowerCase()}("${url}", headers=headers)`;
      return `import requests\n${headerStr}${bodyStr}\n\nresponse = ${reqCall}\nprint(response.json())`;
    }

    if (lang === 'go') {
      return `package main\n\nimport (\n\t"fmt"\n\t"net/http"\n\t"io"\n)\n\nfunc main() {\n\treq, _ := http.NewRequest("${method}", "${url}", nil)\n\tresp, _ := http.DefaultClient.Do(req)\n\tdefer resp.Body.Close()\n\tbody, _ := io.ReadAll(resp.Body)\n\tfmt.Println(string(body))\n}`;
    }

    if (lang === 'rust') {
      return `use reqwest;\n\n#[tokio::main]\nasync fn main() -> Result<(), Box<dyn std.error::Error>> {\n    let client = reqwest::Client::new();\n    let res = client.${method.toLowerCase()}("${url}")\n        .send()\n        .await?;\n    println!("{:#?}", res.text().await?);\n    Ok(())\n}`;
    }

    return '';
  }, [parsed, lang]);

  const copyCode = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title={tool.name}
      subtitle={tool.description}
      howToUse={tool.prerender?.steps || []}
      faq={tool.prerender?.faqs || []}
      relatedTools={[
        { name: 'JSON Formatter', slug: 'json-formatter', categorySlug: 'dev' },
        { name: 'JWT Decoder', slug: 'jwt-decoder', categorySlug: 'dev' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="dev"
      toolSlug="curl-converter"
    >
      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Code size={16} className="text-primary" />
              cURL Command Input
            </label>
            <button
              onClick={() => setCurlInput(SAMPLE_CURL)}
              className="text-xs text-primary hover:underline font-medium"
            >
              Load Sample cURL
            </button>
          </div>
          <textarea
            value={curlInput}
            onChange={e => setCurlInput(e.target.value)}
            rows={4}
            placeholder="Paste curl command..."
            className="w-full font-mono text-xs p-4 rounded-xl border border-border bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
          />
        </div>

        {/* Target Language Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Target Language</label>
          <div className="flex flex-wrap gap-2">
            {(['fetch', 'axios', 'python', 'go', 'rust'] as const).map(l => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${lang === l ? 'bg-primary text-white border-primary' : 'bg-card border-border text-foreground hover:border-primary/40'}`}
              >
                {l === 'fetch' ? 'JS Fetch' : l === 'axios' ? 'Axios' : l === 'python' ? 'Python' : l === 'go' ? 'Go' : 'Rust'}
              </button>
            ))}
          </div>
        </div>

        {/* Generated Code Output */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">Converted Code</span>
            <button
              onClick={copyCode}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          </div>
          <pre className="p-4 font-mono text-xs text-foreground overflow-x-auto leading-relaxed">
            {generatedCode}
          </pre>
        </div>
      </div>
    </ToolLayout>
  );
}
