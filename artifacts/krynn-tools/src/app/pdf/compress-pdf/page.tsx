import { lazy } from "react";
import { getTool, getRelatedTools } from "@/lib/tools";
import { ToolLayout } from "@/components/ToolLayout";
import { generateToolMetadata, generateToolSchema } from "@/lib/seo";

const CompressPdfTool = lazy(() => import("./CompressPdfTool"));

const tool = getTool("pdf", "compress-pdf")!;
const related = getRelatedTools(tool);


const schema = generateToolSchema(tool);

export default function CompressPdfPage() {
  return (
    <ToolLayout
      title="Compress PDF Free — No Upload, No Signup"
      h1="Compress PDF Online Without Uploading to Any Server"
      subtitle="Reduce PDF file size without losing quality. 100% client-side processing."
      howToUse={[
        "Upload your PDF file by dragging it into the drop zone or clicking to browse.",
        "Choose your desired compression quality level.",
        "Click the Compress button to reduce the file size.",
        "Download your compressed PDF file instantly.",
      ]}
      faq={[
        {
          question: "How does PDF compression work?",
          answer: "Our tool uses pdf-lib to compress PDF files by reducing image quality and optimizing the document structure. All processing happens in your browser — no files are uploaded to any server.",
        },
        {
          question: "Will compression reduce the quality of my PDF?",
          answer: "You can choose between different compression levels. Low compression maintains near-original quality with modest size reduction, while high compression significantly reduces file size with some quality loss.",
        },
        {
          question: "Is there a file size limit?",
          answer: "Since all processing happens in your browser, the limit depends on your device's memory. We recommend files under 50MB for the best experience.",
        },
        {
          question: "Is my PDF data private and secure?",
          answer: "Absolutely. Your files never leave your device. All compression is performed locally in your browser using client-side JavaScript. We have no access to your documents.",
        },
        {
          question: "How is this different from Smallpdf or iLovePDF?",
          answer: "Smallpdf limits free users to 2 compressions per day with file size caps, and both Smallpdf and iLovePDF upload your document to their servers. Our tool has no daily limits, no file size caps, and your file never leaves your browser.",
        },
      ]}
      relatedTools={related}
      schema={schema}
      completeGuide={[
        {
          heading: "Why Compress PDF Without Uploading to a Server?",
          body: [
            "Most online PDF compressors — including Smallpdf, iLovePDF, and Adobe Acrobat online — require you to upload your document to their cloud servers before compression happens. This means your contract, invoice, or sensitive file is transmitted over the network and stored temporarily on a third-party server.",
            "Krynn Tools uses pdf-lib (a JavaScript library) to process your PDF entirely within your browser. The file never leaves your device. This is especially important for legal documents, financial records, and personal files where privacy matters.",
            "Since there is no upload step, compression happens instantly — no waiting for file transfer speeds. You also get unlimited file sizes limited only by your device's RAM, not arbitrary server caps.",
          ],
        },
        {
          heading: "Best Free Alternative to Smallpdf and iLovePDF for PDF Compression",
          body: [
            "Smallpdf's free tier limits you to 2 compressions per day with a 5MB file cap. iLovePDF restricts free users to 200MB files and 2 tasks per hour. Adobe Acrobat online requires a Creative Cloud subscription for quality compression.",
            "Krynn Tools offers truly unlimited PDF compression: no daily limits, no file size caps (browser RAM permitting), and no watermarking. Because processing is client-side, there is also no privacy risk.",
          ],
        },
      ]}
    >
      <CompressPdfTool />
    </ToolLayout>
  );
}
