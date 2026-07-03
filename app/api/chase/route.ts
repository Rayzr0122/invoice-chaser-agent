import { NextResponse } from "next/server";
import { chaseInvoices } from "@/lib/llm";
import { mockInvoices } from "@/lib/mock-invoices";

export async function POST() {
  try {
    const results = await chaseInvoices(mockInvoices);
    return NextResponse.json({ results });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
