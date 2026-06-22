import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, expensesTable } from "@workspace/db";
import {
  CreateExpenseBody,
  UpdateExpenseBody,
  UpdateExpenseParams,
  GetExpenseParams,
  DeleteExpenseParams,
  ListExpensesResponse,
  GetExpenseResponse,
  UpdateExpenseResponse,
  GetExpenseSummaryResponse,
  GetMonthlyExpensesResponse,
  GetExpensesByCategoryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/expenses", async (req, res): Promise<void> => {
  const expenses = await db
    .select()
    .from(expensesTable)
    .orderBy(desc(expensesTable.createdAt));

  const mapped = expenses.map((e) => ({
    ...e,
    amount: parseFloat(e.amount),
    createdAt: e.createdAt.toISOString(),
  }));

  res.json(ListExpensesResponse.parse(mapped));
});

router.post("/expenses", async (req, res): Promise<void> => {
  const parsed = CreateExpenseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [expense] = await db
    .insert(expensesTable)
    .values({
      title: parsed.data.title,
      amount: String(parsed.data.amount),
      category: parsed.data.category,
      date: parsed.data.date,
      notes: parsed.data.notes ?? null,
    })
    .returning();

  res.status(201).json(
    GetExpenseResponse.parse({
      ...expense,
      amount: parseFloat(expense.amount),
      createdAt: expense.createdAt.toISOString(),
    })
  );
});

router.get("/expenses/summary", async (_req, res): Promise<void> => {
  const expenses = await db.select().from(expensesTable);

  if (expenses.length === 0) {
    res.json(
      GetExpenseSummaryResponse.parse({
        total: 0,
        average: 0,
        highest: 0,
        monthlyTotal: 0,
        transactionCount: 0,
        monthlyGrowth: 0,
        peakMonth: "",
      })
    );
    return;
  }

  const amounts = expenses.map((e) => parseFloat(e.amount));
  const total = amounts.reduce((a, b) => a + b, 0);
  const average = total / amounts.length;
  const highest = Math.max(...amounts);

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthStr = `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, "0")}`;

  const monthlyTotal = expenses
    .filter((e) => e.date.startsWith(currentMonth))
    .reduce((sum, e) => sum + parseFloat(e.amount), 0);

  const prevMonthTotal = expenses
    .filter((e) => e.date.startsWith(prevMonthStr))
    .reduce((sum, e) => sum + parseFloat(e.amount), 0);

  const monthlyGrowth =
    prevMonthTotal === 0
      ? 0
      : ((monthlyTotal - prevMonthTotal) / prevMonthTotal) * 100;

  const monthlyMap: Record<string, number> = {};
  for (const e of expenses) {
    const month = e.date.substring(0, 7);
    monthlyMap[month] = (monthlyMap[month] ?? 0) + parseFloat(e.amount);
  }

  const peakMonth =
    Object.entries(monthlyMap).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";

  const peakMonthFormatted = peakMonth
    ? new Date(peakMonth + "-01").toLocaleString("default", {
        month: "long",
        year: "numeric",
      })
    : "";

  res.json(
    GetExpenseSummaryResponse.parse({
      total: Math.round(total * 100) / 100,
      average: Math.round(average * 100) / 100,
      highest: Math.round(highest * 100) / 100,
      monthlyTotal: Math.round(monthlyTotal * 100) / 100,
      transactionCount: expenses.length,
      monthlyGrowth: Math.round(monthlyGrowth * 10) / 10,
      peakMonth: peakMonthFormatted,
    })
  );
});

router.get("/expenses/monthly", async (_req, res): Promise<void> => {
  const expenses = await db.select().from(expensesTable);

  const monthlyMap: Record<string, number> = {};
  for (const e of expenses) {
    const month = e.date.substring(0, 7);
    monthlyMap[month] = (monthlyMap[month] ?? 0) + parseFloat(e.amount);
  }

  const sorted = Object.entries(monthlyMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-12)
    .map(([month, total]) => ({
      month: new Date(month + "-01").toLocaleString("default", {
        month: "short",
        year: "numeric",
      }),
      total: Math.round(total * 100) / 100,
    }));

  res.json(GetMonthlyExpensesResponse.parse(sorted));
});

router.get("/expenses/by-category", async (_req, res): Promise<void> => {
  const expenses = await db.select().from(expensesTable);

  const categoryMap: Record<string, { total: number; count: number }> = {};
  for (const e of expenses) {
    if (!categoryMap[e.category]) {
      categoryMap[e.category] = { total: 0, count: 0 };
    }
    categoryMap[e.category]!.total += parseFloat(e.amount);
    categoryMap[e.category]!.count += 1;
  }

  const result = Object.entries(categoryMap)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([category, { total, count }]) => ({
      category,
      total: Math.round(total * 100) / 100,
      count,
    }));

  res.json(GetExpensesByCategoryResponse.parse(result));
});

router.get("/expenses/:id", async (req, res): Promise<void> => {
  const params = GetExpenseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [expense] = await db
    .select()
    .from(expensesTable)
    .where(eq(expensesTable.id, params.data.id));

  if (!expense) {
    res.status(404).json({ error: "Expense not found" });
    return;
  }

  res.json(
    GetExpenseResponse.parse({
      ...expense,
      amount: parseFloat(expense.amount),
      createdAt: expense.createdAt.toISOString(),
    })
  );
});

router.patch("/expenses/:id", async (req, res): Promise<void> => {
  const params = UpdateExpenseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateExpenseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) updateData.title = parsed.data.title;
  if (parsed.data.amount !== undefined) updateData.amount = String(parsed.data.amount);
  if (parsed.data.category !== undefined) updateData.category = parsed.data.category;
  if (parsed.data.date !== undefined) updateData.date = parsed.data.date;
  if ("notes" in parsed.data) updateData.notes = parsed.data.notes ?? null;

  const [expense] = await db
    .update(expensesTable)
    .set(updateData)
    .where(eq(expensesTable.id, params.data.id))
    .returning();

  if (!expense) {
    res.status(404).json({ error: "Expense not found" });
    return;
  }

  res.json(
    UpdateExpenseResponse.parse({
      ...expense,
      amount: parseFloat(expense.amount),
      createdAt: expense.createdAt.toISOString(),
    })
  );
});

router.delete("/expenses/:id", async (req, res): Promise<void> => {
  const params = DeleteExpenseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [expense] = await db
    .delete(expensesTable)
    .where(eq(expensesTable.id, params.data.id))
    .returning();

  if (!expense) {
    res.status(404).json({ error: "Expense not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
