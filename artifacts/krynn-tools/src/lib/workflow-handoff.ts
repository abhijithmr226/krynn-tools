export interface HandoffPayload {
  file: File;
  sourceTool: string;
  targetKey: string;
  createdAt: number;
}

const handoffMap = new Map<string, HandoffPayload>();

/**
 * Stores a processed File in memory for one-click handoff to another browser tool.
 * Stays strictly client-side with zero uploads or localStorage quota limits.
 */
export function setWorkflowHandoff(
  targetKey: string,
  file: File,
  sourceTool: string
): void {
  handoffMap.set(targetKey, {
    file,
    sourceTool,
    targetKey,
    createdAt: Date.now(),
  });
}

export function consumeWorkflowHandoff(
  targetKey: string
): HandoffPayload | null {
  const payload = handoffMap.get(targetKey) ?? null;
  if (!payload) return null;
  handoffMap.delete(targetKey);
  return payload;
}

/**
 * Converts a Blob to a File with a clean filename for seamless handoff.
 */
export function blobToFile(blob: Blob, filename: string, fallbackType: string): File {
  return new File([blob], filename, { type: blob.type || fallbackType });
}
