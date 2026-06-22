import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseList from "@/components/ExpenseList";
import SearchFilter from "@/components/SearchFilter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  Expense,
  useListExpenses,
  useDeleteExpense,
  getListExpensesQueryKey,
  getGetExpenseSummaryQueryKey,
  getGetMonthlyExpensesQueryKey,
  getGetExpensesByCategoryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Transactions() {
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("date-desc");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: expenses = [], isLoading } = useListExpenses();
  const deleteExpense = useDeleteExpense();

  const filteredExpenses = useMemo(() => {
    let result = [...expenses];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          (e.notes && e.notes.toLowerCase().includes(q))
      );
    }
    if (categoryFilter !== "All") {
      result = result.filter((e) => e.category === categoryFilter);
    }
    result.sort((a, b) => {
      switch (sortOrder) {
        case "date-desc":
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case "date-asc":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "amount-desc":
          return b.amount - a.amount;
        case "amount-asc":
          return a.amount - b.amount;
        default:
          return 0;
      }
    });
    return result;
  }, [expenses, searchQuery, categoryFilter, sortOrder]);

  const invalidateQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: getListExpensesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetExpenseSummaryQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetMonthlyExpensesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetExpensesByCategoryQueryKey() });
  }, [queryClient]);

  const handleEdit = useCallback((expense: Expense) => {
    setEditingExpense(expense);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingExpense(null);
  }, []);

  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await deleteExpense.mutateAsync({ id });
        toast({ title: "Expense deleted" });
        if (editingExpense?.id === id) setEditingExpense(null);
        invalidateQueries();
      } catch {
        toast({ title: "Error deleting expense", variant: "destructive" });
      }
    },
    [deleteExpense, editingExpense, invalidateQueries, toast]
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
              <h2 className="text-3xl font-bold tracking-tight mb-1">Transactions</h2>
              <p className="text-muted-foreground">
                Manage and review all your expense records.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <div className="sticky top-24">
                  <ExpenseForm
                    editingExpense={editingExpense}
                    onCancelEdit={handleCancelEdit}
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <Card className="bg-card/50 backdrop-blur-xl border-white/10 shadow-lg">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-medium">All Transactions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <SearchFilter
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                      categoryFilter={categoryFilter}
                      onCategoryFilterChange={setCategoryFilter}
                      sortOrder={sortOrder}
                      onSortOrderChange={setSortOrder}
                      resultCount={filteredExpenses.length}
                    />
                    <div className="mt-4 space-y-2">
                      <ExpenseList
                        expenses={filteredExpenses}
                        isLoading={isLoading}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
