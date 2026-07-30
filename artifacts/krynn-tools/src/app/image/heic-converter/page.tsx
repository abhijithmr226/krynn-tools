import HeicConverterTool from "./HeicConverterTool";
import { getTool, getRelatedTools } from "@/lib/tools";
import { generateToolMetadata, generateToolSchema } from "@/lib/seo";

const tool = getTool("image", "heic-converter")!;
const relatedTools = getRelatedTools(tool, 4).map((t) => ({
  name: t.name,
  slug: t.slug,
  categorySlug: t.categorySlug,
}));

const guide = [
  {
    heading: "How to Convert HEIC to JPG Without Uploading to a Server",
    body: [
      "HEIC (High Efficiency Image Container) is Apple's default photo format since iOS 11. While it saves storage space on your iPhone, HEIC files are notoriously difficult to open on Windows PCs, Android devices, and older software.",
      "Most HEIC converters — including FreeConvert, CloudConvert, and HEICtoJPEG.com — upload your photos to a server for processing, potentially exposing your private pictures. Krynn Tools uses your browser's built-in HEIC decoding capabilities to convert photos entirely on-device.",
      "The tool supports batch conversion: select multiple HEIC files and convert them all at once. Each photo is decoded locally and saved as a standard JPG or PNG that works everywhere — email, social media, and editing software.",
    ],
  },
  {
    heading: "Convert HEIC Photos on Windows Without Buying Any Software",
    body: [
      "Windows 10 and 11 do not natively support HEIC files unless you purchase the HEIF Image Extensions from the Microsoft Store for $0.99. This converter bypasses that requirement entirely — just drag in your HEIC files and download JPG versions that every application can open.",
      "There are no conversion limits, no watermarks, and no account creation. Convert as many iPhone photos as you need, whenever you need them, all while keeping your photos private on your own device.",
    ],
  },
];

const schema = generateToolSchema(tool);
export default function HeicConverterPage() {
  return (
    <HeicConverterTool
      relatedTools={relatedTools}
      schema={schema}
      completeGuide={guide}
    />
  );
}
