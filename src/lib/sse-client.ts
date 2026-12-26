/**
 * Shared client-side SSE reader with CRLF normalization, EOF buffer flush,
 * and safe JSON.parse so malformed chunks never crash the whole stream.
 */
export async function readSseStream(
  res: Response,
  onEvent: (ev: Record<string, unknown>) => void
): Promise<void> {
  if (!res.body) return;
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";

  const emitBlock = (rawBlock: string) => {
    const lines = rawBlock.split("\n");
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const parsed = JSON.parse(payload);
        if (parsed && typeof parsed === "object") {
          onEvent(parsed as Record<string, unknown>);
        }
      } catch {
        // Ignore malformed/partial JSON chunk so stream continues cleanly
      }
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true }).replace(/\r\n/g, "\n");
    let idx: number;
    while ((idx = buf.indexOf("\n\n")) >= 0) {
      const block = buf.slice(0, idx);
      buf = buf.slice(idx + 2);
      if (block.trim()) emitBlock(block);
    }
  }

  buf += dec.decode().replace(/\r\n/g, "\n");
  if (buf.trim()) {
    for (const block of buf.split("\n\n")) {
      if (block.trim()) emitBlock(block);
    }
  }
}
