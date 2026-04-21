import "server-only";

import Anthropic from "@anthropic-ai/sdk";

type ReceiptResult = {
  merchant_name: string;
  total_cents: number;
  datetime: string | null;
  items: string[];
  raw: unknown;
};

const EMPTY_RECEIPT: ReceiptResult = {
  merchant_name: "",
  total_cents: 0,
  datetime: null,
  items: [],
  raw: { unavailable: true },
};

function extractTextBlocks(content: unknown): string {
  if (!Array.isArray(content)) return "";
  return content
    .map((part) => {
      if (part && typeof part === "object" && "type" in part && "text" in part) {
        const typed = part as { type?: string; text?: string };
        return typed.type === "text" ? typed.text ?? "" : "";
      }
      return "";
    })
    .join("\n");
}

function parseJsonPayload(text: string): ReceiptResult {
  try {
    const parsed = JSON.parse(text) as Partial<ReceiptResult>;
    return {
      merchant_name: parsed.merchant_name ?? "",
      total_cents: parsed.total_cents ?? 0,
      datetime: parsed.datetime ?? null,
      items: Array.isArray(parsed.items)
        ? parsed.items.map((item) => String(item))
        : [],
      raw: parsed.raw ?? parsed,
    };
  } catch {
    return {
      ...EMPTY_RECEIPT,
      raw: { parse_error: true, text },
    };
  }
}

export async function extractReceipt(imageBuffer: Buffer): Promise<ReceiptResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      ...EMPTY_RECEIPT,
      raw: { unavailable: true, reason: "missing-anthropic-api-key" },
    };
  }

  const anthropic = new Anthropic({ apiKey });
  const response = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 600,
    system:
      "You extract receipt OCR into strict JSON. Return only JSON with merchant_name, total_cents, datetime, items, raw.",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: "image/jpeg",
              data: imageBuffer.toString("base64"),
            },
          },
          {
            type: "text",
            text:
              "Extract the receipt. total_cents must be an integer in cents. items must be an array of strings. raw should contain any uncertain OCR text.",
          },
        ],
      },
    ],
  });

  const text = extractTextBlocks(response.content);
  return parseJsonPayload(text);
}
