import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface SearchFilterProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (val: string) => void;
  sortOrder: string;
  onSortOrderChange: (val: string) => void;
  resultCount: number;
}

const CATEGORIES = ["All", "Food", "Transport", "Shopping", "Entertainment", "Health", "Education", "Bills", "Other"];

export default function SearchFilter({
  searchQuery, onSearchChange, categoryFilter, onCategoryFilterChange, sortOrder, onSortOrderChange, resultCount
}: SearchFilterProps) {
  
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center bg-card/30 backdrop-blur-md p-4 rounded-xl border border-white/5 mb-6">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search expenses..." 
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 bg-background/50 border-white/10 focus-visible:ring-primary w-full"
        />
      </div>
      
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <Select value={categoryFilter} onValueChange={onCategoryFilterChange}>
          <SelectTrigger className="w-[140px] bg-background/50 border-white/10">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent className="bg-card/95 backdrop-blur-xl border-white/10">
            {CATEGORIES.map(cat => (
              <SelectItem key={cat} value={cat}>{cat === "All" ? "All Categories" : cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortOrder} onValueChange={onSortOrderChange}>
          <SelectTrigger className="w-[140px] bg-background/50 border-white/10">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent className="bg-card/95 backdrop-blur-xl border-white/10">
            <SelectItem value="date-desc">Newest First</SelectItem>
            <SelectItem value="date-asc">Oldest First</SelectItem>
            <SelectItem value="amount-desc">Highest Amount</SelectItem>
            <SelectItem value="amount-asc">Lowest Amount</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="hidden md:block pl-2 border-l border-white/10">
        <Badge variant="outline" className="bg-white/5 text-muted-foreground border-transparent">
          {resultCount} results
        </Badge>
      </div>
    </div>
  );
}
