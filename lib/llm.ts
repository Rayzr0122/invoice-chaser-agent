import { Invoice } from "./mock-invoices";

export type ChaseResult = {
  id: string;
  tier: "friendly" | "firm" | "final";
  subject: string;
  body: string;
};

const SYSTEM_PROMPT = `You are an accounts-receivable assistant. For each invoice, pick an escalation tier based on daysOverdue:
- "friendly" for 1-14 days overdue
- "firm" for 15-30 days overdue
- "final" for 31+ days overdue

Then draft a short reminder email (3-5 sentences) in that tone, addressed to the client by name, referencing the invoice ID and amount. Friendly = warm, assumes oversight. Firm = direct, requests payment date. Final = serious, states next steps (late fees / collections / pausing work) without being hostile.

Return ONLY a JSON object with an "invoices" key containing an array, one object per invoice, each with exactly these keys: id, tier, subject, body.`;

export async function chaseInvoices(invoices: Invoice[]): Promise<ChaseResult[]> {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
  if (!apiKey) throw new Error("GROQ_API_KEY not set — see .env.local.example");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Invoices:\n${JSON.stringify(invoices, null, 2)}` },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("No content in Groq response");

  const parsed = JSON.parse(text);
  return Array.isArray(parsed) ? parsed : parsed.invoices;
}
