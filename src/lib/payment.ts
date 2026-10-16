
const NURUPAY_API_BASE = "https://api.nurupay.io/v1";

export interface CreateCollectionParams {
  amount: number;
  phone: string;
  reference: string;
  idempotencyKey: string;
}

interface NuruPayCollectionData {
  id?: string;
  status?: string;
  [key: string]: unknown;
}

interface NuruPayResponse {
  data?: NuruPayCollectionData;
  id?: string;
  status?: string;
  [key: string]: unknown;
}

function parseResponse(text: string): NuruPayResponse {
  if (!text) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(text);

    if (
      typeof parsed === "object" &&
      parsed !== null &&
      !Array.isArray(parsed)
    ) {
      return parsed as NuruPayResponse;
    }

    return { rawResponse: parsed };
  } catch {
    return { rawResponse: text.slice(0, 1000) };
  }
}

export async function createCollection({
  amount,
  phone,
  reference,
  idempotencyKey,
}: CreateCollectionParams): Promise<NuruPayResponse> {
  const apiKey = process.env.NURUPAY_API_KEY;

  if (!apiKey) {
    throw new Error("NURUPAY_API_KEY is missing.");
  }

  if (!Number.isSafeInteger(amount) || amount < 500) {
    throw new Error("Invalid payment amount.");
  }

  const response = await fetch(`${NURUPAY_API_BASE}/collections`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ amount, phone, reference }),
    cache: "no-store",
  });

  const result = parseResponse(await response.text());

  if (!response.ok) {
    console.error(
      "[PAYMENT] NuruPay collection validation details:",
      JSON.stringify(
        {
          status: response.status,
          error: result,
        },
        null,
        2
      )
    );

    throw new Error(
      `NuruPay rejected the collection request (HTTP ${response.status}). Check the validation details above.`
    );
  }

  return result;
}

export async function getCollectionStatus(
  collectionId: string
): Promise<NuruPayResponse> {
  const apiKey = process.env.NURUPAY_API_KEY;

  if (!apiKey) {
    throw new Error("NURUPAY_API_KEY is missing.");
  }

  const response = await fetch(
    `${NURUPAY_API_BASE}/collections/${encodeURIComponent(collectionId)}`,
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      cache: "no-store",
    }
  );

  const result = parseResponse(await response.text());

  if (!response.ok) {
    console.error("NuruPay status check failed:", {
      status: response.status,
      error: result,
    });

    throw new Error("Could not check NuruPay payment status.");
  }

  return result;
}
