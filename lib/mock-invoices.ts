export type Invoice = {
  id: string;
  client: string;
  amount: number;
  currency: string;
  dueDate: string;
  daysOverdue: number;
};

export const mockInvoices: Invoice[] = [
  { id: "INV-1042", client: "Bright Path Marketing", amount: 2400, currency: "USD", dueDate: "2026-06-24", daysOverdue: 9 },
  { id: "INV-1038", client: "Northwind Retail Co.", amount: 950, currency: "USD", dueDate: "2026-06-10", daysOverdue: 23 },
  { id: "INV-1021", client: "Ferro Logistics Ltd", amount: 6200, currency: "USD", dueDate: "2026-05-15", daysOverdue: 49 },
  { id: "INV-1050", client: "Studio Kestrel", amount: 1200, currency: "USD", dueDate: "2026-06-28", daysOverdue: 5 },
  { id: "INV-1015", client: "Vantage Consulting Group", amount: 3800, currency: "USD", dueDate: "2026-05-02", daysOverdue: 62 },
];
