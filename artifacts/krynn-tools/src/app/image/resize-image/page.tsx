import ResizeImageTool from "./ResizeImageTool";
import { getTool, getRelatedTools } from "@/lib/tools";
import { generateToolMetadata, generateToolSchema } from "@/lib/seo";

const tool = getTool("image", "resize-image")!;
const relatedTools = getRelatedTools(tool, 4).map((t) => ({
  name: t.name,
  slug: t.slug,
  categorySlug: t.categorySlug,
}));

const guide = [
  {
    heading: "How to Resize Images for Social Media Without Losing Quality",
    body: [
      "Every social media platform has its own ideal image dimensions. LinkedIn banners need 1584x396 px, Instagram Stories require 1080x1920 px, and Twitter/X header images work best at 1500x500 px. Using the wrong size means crops, compression artifacts, or awkward padding.",
      "Krynn Tools lets you resize any image to exact pixel dimensions with aspect ratio lock, preventing distortion. The resizing happens entirely in your browser using the Canvas API — your photos never leave your device.",
      "Unlike Canva or Adobe Express, there is no signup required, no watermark added, and no file size limits. Upload a photo, type your dimensions, and download the perfectly sized result instantly.",
    ],
  },
  {
    heading: "Resize Images for LinkedIn, Instagram, and Etsy Listings Free",
    body: [
      "LinkedIn banners, Instagram posts, Etsy product photos, and Facebook covers all need different aspect ratios. Instead of opening Photoshop or paying for Canva Pro, use this tool to batch-resize images for any platform.",
      "The lock-aspect-ratio feature ensures your image never looks stretched or squashed. Since everything is client-side, you can resize private product photos and confidential designs without uploading them anywhere.",
    ],
  },
];

const schema = generateToolSchema(tool);
export default function ResizeImagePage() {
  return (
    <ResizeImageTool
      relatedTools={relatedTools}
      schema={schema}
      completeGuide={guide}
    />
  );
}
