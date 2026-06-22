import { useEffect, useRef, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Expense, useCreateExpense, useUpdateExpense, getListExpensesQueryKey, getGetExpenseSummaryQueryKey, getGetMonthlyExpensesQueryKey, getGetExpensesByCategoryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const CATEGORIES = ["Food", "Transport", "Shopping", "Entertainment", "Health", "Education", "Bills", "Other"];

const expenseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  category: z.string().min(1, "Category is required"),
  date: z.string().min(1, "Date is required"),
  notes: z.string().optional(),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

interface ExpenseFormProps {
  editingExpense: Expense | null;
  onCancelEdit: () => void;
}

export default function ExpenseForm({ editingExpense, onCancelEdit }: ExpenseFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const titleInputRef = useRef<HTMLInputElement>(null);
  
  const createExpense = useCreateExpense();
  const updateExpense = useUpdateExpense();

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: "",
      amount: undefined,
      category: "",
      date: format(new Date(), "yyyy-MM-dd"),
      notes: "",
    },
  });

  useEffect(() => {
    if (editingExpense) {
      form.reset({
        title: editingExpense.title,
        amount: editingExpense.amount,
        category: editingExpense.category,
        date: editingExpense.date,
        notes: editingExpense.notes || "",
      });
      titleInputRef.current?.focus();
    } else {
      form.reset({
        title: "",
        amount: undefined as any,
        category: "",
        date: format(new Date(), "yyyy-MM-dd"),
        notes: "",
      });
    }
  }, [editingExpense, form]);

  useEffect(() => {
    titleInputRef.current?.focus();
  }, []);

  const invalidateQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: getListExpensesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetExpenseSummaryQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetMonthlyExpensesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetExpensesByCategoryQueryKey() });
  }, [queryClient]);

  const onSubmit = useCallback(async (data: ExpenseFormValues) => {
    try {
      if (editingExpense) {
        await updateExpense.mutateAsync({
          id: editingExpense.id,
          data: { ...data, notes: data.notes || null }
        });
        toast({ title: "Expense updated" });
        onCancelEdit();
      } else {
        await createExpense.mutateAsync({
          data: { ...data, notes: data.notes || undefined }
        });
        toast({ title: "Expense created" });
        form.reset({
          title: "",
          amount: undefined as any,
          category: "",
          date: format(new Date(), "yyyy-MM-dd"),
          notes: "",
        });
        titleInputRef.current?.focus();
      }
      invalidateQueries();
    } catch (error) {
      toast({ title: "Error", description: "Failed to save expense", variant: "destructive" });
    }
  }, [editingExpense, createExpense, updateExpense, form, invalidateQueries, onCancelEdit, toast]);

  const isPending = createExpense.isPending || updateExpense.isPending;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="bg-card/50 backdrop-blur-xl border-white/10 shadow-lg">
        <CardHeader>
          <CardTitle>{editingExpense ? "Edit Expense" : "Add Expense"}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Grocery shopping" {...field} ref={titleInputRef} className="bg-background/50 border-white/10 focus-visible:ring-primary" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount ($)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="0.00" {...field} className="bg-background/50 border-white/10 focus-visible:ring-primary tabular-nums" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} className="bg-background/50 border-white/10 focus-visible:ring-primary" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background/50 border-white/10 focus:ring-primary">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-card/95 backdrop-blur-xl border-white/10">
                        {CATEGORIES.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Any extra details..." {...field} className="bg-background/50 border-white/10 focus-visible:ring-primary min-h-[80px]" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={isPending} className="flex-1 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] transition-shadow">
                  {isPending ? "Saving..." : editingExpense ? "Update Expense" : "Add Expense"}
                </Button>
                {editingExpense && (
                  <Button type="button" variant="secondary" onClick={onCancelEdit} className="flex-1 bg-white/5 hover:bg-white/10 text-foreground border-white/10">
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
