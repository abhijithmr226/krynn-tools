import { useState } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { ToolLayout, FileDropZone } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Download, FilePdf, ArrowsClockwise } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'add-page-numbers' && t.categorySlug === 'pdf')!;

export default function AddPageNumbersPage() {
  const [file, setFile] = useState<File | null>(null);
  const [position, setPosition] = useState<'bottom-center' | 'bottom-right' | 'top-right'>('bottom-center');
  const [format, setFormat] = useState<'simple' | 'full'>('full');
  const [fontSize, setFontSize] = useState(10);
  const [processing, setProcessing] = useState(false);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);

  const processPdf = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer);
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const pages = pdfDoc.getPages();
      const totalPages = pages.length;

      for (let i = 0; i < totalPages; i++) {
        const page = pages[i];
        const { width, height } = page.getSize();
        const text = format === 'full' ? `Page ${i + 1} of ${totalPages}` : `${i + 1}`;
        const textWidth = helveticaFont.widthOfTextAtSize(text, fontSize);

        let x = (width - textWidth) / 2;
        let y = 20;

        if (position === 'bottom-right') {
          x = width - textWidth - 30;
          y = 20;
        } else if (position === 'top-right') {
          x = width - textWidth - 30;
          y = height - 30;
        }

        page.drawText(text, {
          x,
          y,
          size: fontSize,
          font: helveticaFont,
          color: rgb(0.3, 0.3, 0.3),
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      setProcessedUrl(URL.createObjectURL(blob));
    } catch (err) {
      alert('Failed to process PDF file. Ensure the PDF is not password encrypted.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolLayout
      title={tool.name}
      subtitle={tool.description}
      howToUse={tool.prerender?.steps || []}
      faq={tool.prerender?.faqs || []}
      relatedTools={[
        { name: 'Compress PDF', slug: 'compress-pdf', categorySlug: 'pdf' },
        { name: 'PDF to Word', slug: 'pdf-to-word', categorySlug: 'pdf' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="pdf"
      toolSlug="add-page-numbers"
    >
      <div className="space-y-6">
        {!file ? (
          <FileDropZone accept=".pdf" onFile={setFile} label="Drag & drop your PDF file to add page numbers" />
        ) : (
          <div className="space-y-6">
            {/* File Info */}
            <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
              <div className="flex items-center gap-3">
                <FilePdf size={28} className="text-primary" />
                <div>
                  <div className="font-semibold text-sm text-foreground truncate max-w-xs">{file.name}</div>
                  <div className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
              </div>
              <button
                onClick={() => { setFile(null); setProcessedUrl(null); }}
                className="text-xs text-muted-foreground hover:text-destructive transition-colors"
              >
                Change File
              </button>
            </div>

            {/* Options */}
            <div className="grid gap-4 sm:grid-cols-2 p-6 rounded-2xl border border-border bg-card">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Number Position</label>
                <select
                  value={position}
                  onChange={e => setPosition(e.target.value as any)}
                  className="w-full text-xs p-3 rounded-xl border border-border bg-muted/50 text-foreground"
                >
                  <option value="bottom-center">Bottom Center</option>
                  <option value="bottom-right">Bottom Right</option>
                  <option value="top-right">Top Right</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Number Format</label>
                <select
                  value={format}
                  onChange={e => setFormat(e.target.value as any)}
                  className="w-full text-xs p-3 rounded-xl border border-border bg-muted/50 text-foreground"
                >
                  <option value="full">Page X of Y (e.g. Page 1 of 10)</option>
                  <option value="simple">Simple Number (e.g. 1)</option>
                </select>
              </div>
            </div>

            {/* Actions */}
            {!processedUrl ? (
              <button
                onClick={processPdf}
                disabled={processing}
                className="w-full py-3.5 rounded-xl bg-primary text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary-hover transition-all shadow-md"
              >
                {processing && <ArrowsClockwise size={18} className="animate-spin" />}
                {processing ? 'Stamping Page Numbers...' : 'Add Page Numbers to PDF'}
              </button>
            ) : (
              <a
                href={processedUrl}
                download={`numbered_${file.name}`}
                className="w-full py-3.5 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-md"
              >
                <Download size={18} />
                Download Numbered PDF
              </a>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
