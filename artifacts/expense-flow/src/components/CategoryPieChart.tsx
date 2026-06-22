import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetExpensesByCategory } from "@workspace/api-client-react";

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#10b981", // emerald
  Transport: "#3b82f6", // blue
  Shopping: "#a855f7", // purple
  Entertainment: "#f59e0b", // amber
  Health: "#ef4444", // red
  Education: "#06b6d4", // cyan
  Bills: "#f97316", // orange
  Other: "#64748b", // slate
};

export default function CategoryPieChart() {
  const { data: categoryData, isLoading } = useGetExpensesByCategory();

  const total = useMemo(() => {
    return categoryData?.reduce((acc, curr) => acc + curr.total, 0) || 0;
  }, [categoryData]);

  if (isLoading) {
    return (
      <Card className="bg-card/50 backdrop-blur-xl border-white/10 shadow-lg h-[400px] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </Card>
    );
  }

  if (!categoryData || categoryData.length === 0) {
    return (
      <Card className="bg-card/50 backdrop-blur-xl border-white/10 shadow-lg h-[400px] flex items-center justify-center">
        <p className="text-muted-foreground">No data available</p>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 backdrop-blur-xl border-white/10 shadow-lg flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg font-medium">Category Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="total"
                nameKey="category"
                stroke="none"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.category] || CATEGORY_COLORS.Other} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => `$${value.toFixed(2)}`}
                contentStyle={{ 
                  backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                }}
                itemStyle={{ color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-6 space-y-4 overflow-y-auto pr-2 max-h-[200px]">
          {categoryData.sort((a, b) => b.total - a.total).map(cat => {
            const percentage = total > 0 ? (cat.total / total) * 100 : 0;
            const color = CATEGORY_COLORS[cat.category] || CATEGORY_COLORS.Other;
            
            return (
              <div key={cat.category} className="space-y-1">
                <div className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                    <span className="font-medium">{cat.category}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground text-xs">{cat.count} tx</span>
                    <span className="font-bold tabular-nums">${cat.total.toFixed(2)}</span>
                  </div>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500" 
                    style={{ width: `${percentage}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
