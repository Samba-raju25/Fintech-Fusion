import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { DollarSign, Activity, TrendingUp, Calendar, CreditCard } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import StatsCard from "@/components/StatsCard";
import ExpenseChart from "@/components/ExpenseChart";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseList from "@/components/ExpenseList";
import CategoryPieChart from "@/components/CategoryPieChart";
import SearchFilter from "@/components/SearchFilter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { 
  Expense, 
  useGetExpenseSummary, 
  useListExpenses, 
  useDeleteExpense,
  getListExpensesQueryKey,
  getGetExpenseSummaryQueryKey,
  getGetMonthlyExpensesQueryKey,
  getGetExpensesByCategoryQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Dashboard() {
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("date-desc");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: summary } = useGetExpenseSummary();
  const { data: expenses = [], isLoading: isLoadingExpenses } = useListExpenses();
  const deleteExpense = useDeleteExpense();

  const filteredExpenses = useMemo(() => {
    let result = [...expenses];

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(e => 
        e.title.toLowerCase().includes(lowerQuery) || 
        (e.notes && e.notes.toLowerCase().includes(lowerQuery))
      );
    }

    if (categoryFilter !== "All") {
      result = result.filter(e => e.category === categoryFilter);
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

  const handleEdit = useCallback((expense: Expense) => {
    setEditingExpense(expense);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingExpense(null);
  }, []);

  const invalidateQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: getListExpensesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetExpenseSummaryQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetMonthlyExpensesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetExpensesByCategoryQueryKey() });
  }, [queryClient]);

  const handleDelete = useCallback(async (id: number) => {
    try {
      await deleteExpense.mutateAsync({ id });
      toast({ title: "Expense deleted" });
      if (editingExpense?.id === id) {
        setEditingExpense(null);
      }
      invalidateQueries();
    } catch (error) {
      toast({ title: "Error deleting expense", variant: "destructive" });
    }
  }, [deleteExpense, editingExpense, invalidateQueries, toast]);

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
            {/* Header */}
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-1">Dashboard</h2>
              <p className="text-muted-foreground">Your financial command center.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <StatsCard 
                title="Total Expense" 
                value={`$${summary?.total?.toFixed(2) || '0.00'}`} 
                icon={DollarSign} 
              />
              <StatsCard 
                title="Monthly Total" 
                value={`$${summary?.monthlyTotal?.toFixed(2) || '0.00'}`} 
                icon={Calendar}
                trend={summary?.monthlyGrowth ? `${summary.monthlyGrowth > 0 ? '+' : ''}${summary.monthlyGrowth.toFixed(1)}%` : undefined}
                trendUp={summary?.monthlyGrowth ? summary.monthlyGrowth < 0 : undefined} 
              />
              <StatsCard 
                title="Transactions" 
                value={`${summary?.transactionCount || 0}`} 
                icon={CreditCard} 
              />
              <StatsCard 
                title="Average Expense" 
                value={`$${summary?.average?.toFixed(2) || '0.00'}`} 
                icon={Activity} 
              />
              <StatsCard 
                title="Highest Expense" 
                value={`$${summary?.highest?.toFixed(2) || '0.00'}`} 
                icon={TrendingUp} 
              />
            </div>

            {/* Charts Row */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ExpenseChart />
              </div>
              <div className="lg:col-span-1">
                <CategoryPieChart />
              </div>
            </div>

            {/* Main Content Area */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <div className="sticky top-24">
                  <ExpenseForm 
                    editingExpense={editingExpense} 
                    onCancelEdit={handleCancelEdit} 
                  />
                </div>
              </div>
              
              <div className="lg:col-span-2 flex flex-col h-full">
                <Card className="bg-card/50 backdrop-blur-xl border-white/10 shadow-lg flex-1 flex flex-col">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-medium">Recent Expenses</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <SearchFilter
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                      categoryFilter={categoryFilter}
                      onCategoryFilterChange={setCategoryFilter}
                      sortOrder={sortOrder}
                      onSortOrderChange={setSortOrder}
                      resultCount={filteredExpenses.length}
                    />
                    
                    <div className="flex-1 overflow-auto pr-2 -mr-2 space-y-2 pb-4">
                      <ExpenseList
                        expenses={filteredExpenses}
                        isLoading={isLoadingExpenses}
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
