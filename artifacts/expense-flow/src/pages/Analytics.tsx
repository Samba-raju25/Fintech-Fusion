import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import ExpenseChart from "@/components/ExpenseChart";
import CategoryPieChart from "@/components/CategoryPieChart";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  useGetExpenseSummary,
  useListExpenses,
  useGetExpensesByCategory,
} from "@workspace/api-client-react";
import { DollarSign, TrendingUp, Activity, Calendar, CreditCard, Award } from "lucide-react";

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#10b981",
  Transport: "#3b82f6",
  Shopping: "#a855f7",
  Entertainment: "#f59e0b",
  Health: "#ef4444",
  Education: "#06b6d4",
  Bills: "#f97316",
  Other: "#64748b",
};

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}

export default function Analytics() {
  const { data: summary } = useGetExpenseSummary();
  const { data: expenses = [] } = useListExpenses();
  const { data: byCategory = [] } = useGetExpensesByCategory();

  const totalAllCategories = useMemo(
    () => byCategory.reduce((sum, c) => sum + c.total, 0),
    [byCategory]
  );

  const topCategory = useMemo(
    () => (byCategory.length > 0 ? byCategory[0] : null),
    [byCategory]
  );

  const avgPerTransaction = useMemo(
    () => (summary ? summary.average : 0),
    [summary]
  );

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <div className="flex-1 p-6 md:p-8 overflow-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-7xl mx-auto space-y-8"
          >
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-1">Analytics</h2>
              <p className="text-muted-foreground">
                Deep insights into your spending patterns.
              </p>
            </div>

            {/* Summary stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  icon: DollarSign,
                  label: "Total Spent",
                  value: `$${summary?.total?.toFixed(2) ?? "0.00"}`,
                  color: "text-primary",
                  glow: "shadow-[0_0_20px_rgba(59,130,246,0.15)]",
                },
                {
                  icon: Calendar,
                  label: "This Month",
                  value: `$${summary?.monthlyTotal?.toFixed(2) ?? "0.00"}`,
                  color: "text-accent",
                  glow: "shadow-[0_0_20px_rgba(245,158,11,0.12)]",
                },
                {
                  icon: CreditCard,
                  label: "Transactions",
                  value: `${summary?.transactionCount ?? 0}`,
                  color: "text-emerald-400",
                  glow: "shadow-[0_0_20px_rgba(16,185,129,0.12)]",
                },
                {
                  icon: Activity,
                  label: "Avg / Transaction",
                  value: `$${avgPerTransaction.toFixed(2)}`,
                  color: "text-purple-400",
                  glow: "shadow-[0_0_20px_rgba(168,85,247,0.12)]",
                },
                {
                  icon: TrendingUp,
                  label: "Highest Expense",
                  value: `$${summary?.highest?.toFixed(2) ?? "0.00"}`,
                  color: "text-red-400",
                  glow: "shadow-[0_0_20px_rgba(239,68,68,0.12)]",
                },
                {
                  icon: Award,
                  label: "Peak Month",
                  value: summary?.peakMonth || "—",
                  color: "text-cyan-400",
                  glow: "shadow-[0_0_20px_rgba(6,182,212,0.12)]",
                },
              ].map((item) => (
                <motion.div
                  key={item.label}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Card
                    className={`bg-card/50 backdrop-blur-xl border-white/10 ${item.glow}`}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-white/5">
                          <item.icon className={`w-4 h-4 ${item.color}`} />
                        </div>
                        <span className="text-muted-foreground text-sm">{item.label}</span>
                      </div>
                      <p className={`text-2xl font-bold tabular-nums ${item.color}`}>
                        {item.value}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Charts row */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ExpenseChart />
              </div>
              <div className="lg:col-span-1">
                <CategoryPieChart />
              </div>
            </div>

            {/* Category bar chart + breakdown table */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="bg-card/50 backdrop-blur-xl border-white/10">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-medium">Spending by Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={byCategory}
                      margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(255,255,255,0.05)"
                      />
                      <XAxis
                        dataKey="category"
                        tick={{ fill: "#64748b", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "#64748b", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `$${v}`}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "rgba(15,23,42,0.95)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "8px",
                          color: "#e2e8f0",
                        }}
                        formatter={(value: number) => [`$${value.toFixed(2)}`, "Total"]}
                      />
                      <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                        {byCategory.map((entry) => (
                          <Cell
                            key={entry.category}
                            fill={CATEGORY_COLORS[entry.category] ?? "#64748b"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-card/50 backdrop-blur-xl border-white/10">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-medium">Category Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    {byCategory.map((cat) => {
                      const pct =
                        totalAllCategories > 0
                          ? ((cat.total / totalAllCategories) * 100).toFixed(1)
                          : "0.0";
                      const color = CATEGORY_COLORS[cat.category] ?? "#64748b";
                      return (
                        <div key={cat.category} className="py-2.5 border-b border-white/5 last:border-0">
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: color }}
                              />
                              <span className="text-sm font-medium">{cat.category}</span>
                              <span className="text-xs text-muted-foreground">
                                {cat.count} tx
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="font-semibold tabular-nums text-sm">
                                ${cat.total.toFixed(2)}
                              </span>
                              <span className="text-xs text-muted-foreground ml-2">
                                {pct}%
                              </span>
                            </div>
                          </div>
                          <div className="h-1 rounded-full bg-white/5 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {topCategory && (
                    <div className="mt-5 p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="text-xs text-muted-foreground mb-0.5">Top spending category</p>
                      <p className="font-semibold text-primary">{topCategory.category}</p>
                      <p className="text-xs text-muted-foreground">
                        ${topCategory.total.toFixed(2)} across {topCategory.count} transactions
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Monthly growth indicator */}
            <Card className="bg-card/50 backdrop-blur-xl border-white/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Period Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-0 divide-x divide-white/5">
                  {[
                    { label: "Total Spent", value: `$${summary?.total?.toFixed(2) ?? "0.00"}` },
                    { label: "This Month", value: `$${summary?.monthlyTotal?.toFixed(2) ?? "0.00"}` },
                    {
                      label: "Month-over-Month",
                      value: summary?.monthlyGrowth != null
                        ? `${summary.monthlyGrowth > 0 ? "+" : ""}${summary.monthlyGrowth.toFixed(1)}%`
                        : "—",
                      highlight:
                        summary?.monthlyGrowth != null
                          ? summary.monthlyGrowth < 0
                            ? "text-emerald-400"
                            : "text-red-400"
                          : undefined,
                    },
                    { label: "Peak Month", value: summary?.peakMonth || "—" },
                  ].map((item) => (
                    <div key={item.label} className="px-6 py-4 first:pl-0 last:pr-0">
                      <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                      <p
                        className={`text-xl font-bold tabular-nums ${item.highlight ?? "text-foreground"}`}
                      >
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
