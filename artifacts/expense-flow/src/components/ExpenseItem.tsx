import { useState } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Pencil, Trash2 } from "lucide-react";
import { Expense } from "@workspace/api-client-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

interface ExpenseItemProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (id: number) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Food: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  Transport: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  Shopping: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  Entertainment: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  Health: "bg-red-500/10 text-red-500 border-red-500/20",
  Education: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
  Bills: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  Other: "bg-slate-500/10 text-slate-500 border-slate-500/20",
};

export default function ExpenseItem({ expense, onEdit, onDelete }: ExpenseItemProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    onDelete(expense.id);
  };

  const badgeColor = CATEGORY_COLORS[expense.category] || CATEGORY_COLORS.Other;

  return (
    <div className="group flex items-center justify-between p-4 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all duration-200">
      <div className="flex items-center gap-4">
        <div className="flex-col flex gap-1">
          <span className="font-medium text-foreground">{expense.title}</span>
          <span className="text-xs text-muted-foreground">{format(new Date(expense.date), "MMM d, yyyy")}</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <Badge variant="outline" className={`hidden sm:inline-flex ${badgeColor}`}>
          {expense.category}
        </Badge>
        <span className="font-bold tabular-nums">${expense.amount.toFixed(2)}</span>
        
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(expense)}
            className="p-2 rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
          
          <AlertDialog open={isDeleting} onOpenChange={setIsDeleting}>
            <AlertDialogTrigger asChild>
              <button className="p-2 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-card/95 backdrop-blur-xl border-white/10">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Expense</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{expense.title}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-transparent border-white/10 hover:bg-white/5">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive/90 hover:bg-destructive text-destructive-foreground shadow-[0_0_15px_rgba(239,68,68,0.5)]"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}
