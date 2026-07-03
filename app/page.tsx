"use client";

import { useState } from "react";
import { mockInvoices } from "@/lib/mock-invoices";
import type { ChaseResult } from "@/lib/llm";

const TIER_STYLES: Record<ChaseResult["tier"], string> = {
  friendly: "bg-green-100 text-green-800 border-green-300",
  firm: "bg-amber-100 text-amber-800 border-amber-300",
  final: "bg-red-100 text-red-800 border-red-300",
};

export default function Home() {
  const [results, setResults] = useState<ChaseResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  async function runChase() {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch("/api/chase", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setResults(data.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-4 sm:px-8">
      <main className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold text-zinc-900">Invoice Chaser Agent</h1>
        <p className="mt-2 text-zinc-600">
          Overdue invoices below are classified by lateness and given an escalating,
          on-brand reminder email — automatically.
        </p>

        <div className="mt-8 overflow-hidden rounded-lg border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-zinc-100 text-left text-zinc-500">
              <tr>
                <th className="px-4 py-2 font-medium">Invoice</th>
                <th className="px-4 py-2 font-medium">Client</th>
                <th className="px-4 py-2 font-medium">Amount</th>
                <th className="px-4 py-2 font-medium">Days Overdue</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {mockInvoices.map((inv) => {
                const result = results?.find((r) => r.id === inv.id);
                return (
                  <tr key={inv.id} className="border-t border-zinc-100">
                    <td className="px-4 py-3 font-mono text-xs text-zinc-500">{inv.id}</td>
                    <td className="px-4 py-3 text-zinc-900">{inv.client}</td>
                    <td className="px-4 py-3 text-zinc-900">
                      ${inv.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-zinc-900">{inv.daysOverdue}</td>
                    <td className="px-4 py-3">
                      {result ? (
                        <button
                          onClick={() => setOpenId(openId === inv.id ? null : inv.id)}
                          className={`rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${TIER_STYLES[result.tier]}`}
                        >
                          {result.tier} — view draft
                        </button>
                      ) : (
                        <span className="text-xs text-zinc-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {results &&
          openId &&
          (() => {
            const r = results.find((x) => x.id === openId);
            if (!r) return null;
            return (
              <div className="mt-4 rounded-lg border border-zinc-200 bg-white p-5">
                <div className="text-xs uppercase tracking-wide text-zinc-400">
                  Draft email — {r.tier} tier
                </div>
                <div className="mt-1 font-semibold text-zinc-900">{r.subject}</div>
                <p className="mt-2 whitespace-pre-line text-sm text-zinc-700">{r.body}</p>
              </div>
            );
          })()}

        <div className="mt-8 flex items-center gap-4">
          <button
            onClick={runChase}
            disabled={loading}
            className="rounded-md bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 disabled:opacity-50"
          >
            {loading ? "Chasing invoices…" : "Chase Invoices"}
          </button>
          {error && <span className="text-sm text-red-600">{error}</span>}
        </div>

        <p className="mt-10 text-xs text-zinc-400">
          Demo data only — no real emails sent. Built as a fixed-price agent for agencies
          and SMBs. This runs daily in production and never forgets a follow-up.
        </p>
      </main>
    </div>
  );
}
