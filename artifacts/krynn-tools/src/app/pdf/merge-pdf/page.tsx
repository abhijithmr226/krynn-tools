import { lazy } from "react";
import { getTool, getRelatedTools } from "@/lib/tools";
import { ToolLayout } from "@/components/ToolLayout";
import { generateToolMetadata, generateToolSchema } from "@/lib/seo";

const MergePdfTool = lazy(() => import("./MergePdfTool"));

const tool = getTool("pdf", "merge-pdf")!;
const related = getRelatedTools(tool);


const schema = generateToolSchema(tool);

export default function MergePdfPage() {
  return (
    <ToolLayout
      title="Merge PDF Files Free — No Watermark, No Signup"
      h1="Merge PDF Files Online — No Watermarks, No Signups"
      subtitle="Combine multiple PDF files into one document. Free, fast, and secure."
      howToUse={[
        "Upload two or more PDF files by dragging them into the drop zone.",
        "Arrange the files in your desired order using the move up/down buttons.",
        "Click the Merge PDF button to combine all files.",
        "Download the merged PDF document instantly.",
      ]}
      faq={[
        {
          question: "How many PDF files can I merge at once?",
          answer: "You can merge as many PDF files as your browser's memory allows. For the best experience, we recommend merging up to 20 files at a time.",
        },
        {
          question: "Will merging affect the quality of my PDFs?",
          answer: "No. Merging PDFs simply combines the pages from each file into a single document. There is no quality loss during the process.",
        },
        {
          question: "Can I reorder the files before merging?",
          answer: "Yes. After uploading your files, you can use the move up and move down buttons to arrange them in any order before merging.",
        },
        {
          question: "Are my files safe when merging?",
          answer: "Absolutely. All merging is performed locally in your browser using pdf-lib. Your files are never uploaded to any server.",
        },
        {
          question: "Do you add a watermark to merged PDFs?",
          answer: "No. Unlike many free PDF mergers that add a 'Powered by' watermark or force a Pro upgrade to remove it, our tool outputs a clean, unmarked document every time.",
        },
      ]}
      relatedTools={related}
      schema={schema}
      completeGuide={[
        {
          heading: "How to Merge PDF Files Without Watermarks or Limits",
          body: [
            "Most free PDF mergers add watermarks to your output unless you pay for a subscription. Smallpdf adds a watermark on the free tier, iLovePDF limits free users to 2 merges per hour, and Adobe Acrobat requires a paid plan for merging.",
            "Krynn Tools merges PDFs with zero restrictions: no watermarks, no daily limits, no file size caps. Your documents are also never uploaded to a server — everything runs locally in your browser using pdf-lib.",
            "The drag-and-drop reordering lets you arrange pages visually before merging, so you get exactly the document structure you need.",
          ],
        },
        {
          heading: "Best Free PDF Merger for Students and Professionals",
          body: [
            "Students often need to combine lecture slides, research PDFs, and assignment sheets into single documents — but can't afford premium tools. Freelancers merge contracts, portfolios, and invoices without wanting client data uploaded to third parties.",
            "Our tool serves both use cases: unlimited merges for students on a budget and private, server-free processing for professionals handling sensitive documents.",
          ],
        },
      ]}
    >
      <MergePdfTool />
    </ToolLayout>
  );
}
