import { useState } from "react";
import { motion } from "framer-motion";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useGetExpenseSummary, useListExpenses } from "@workspace/api-client-react";
import { User, Bell, Shield, Database, Palette, Download } from "lucide-react";

const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Entertainment",
  "Health",
  "Education",
  "Bills",
  "Other",
];

function SettingSection({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="bg-card/50 backdrop-blur-xl border-white/10">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <Icon className="w-4 h-4 text-primary" />
          </div>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function Toggle({
  label,
  description,
  defaultChecked = false,
}: {
  label: string;
  description?: string;
  defaultChecked?: boolean;
}) {
  const [enabled, setEnabled] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description && (
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      <button
        onClick={() => setEnabled(!enabled)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
          enabled ? "bg-primary" : "bg-white/10"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition duration-200 ${
            enabled ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  const [displayName, setDisplayName] = useState("Jane Doe");
  const [email, setEmail] = useState("jane@example.com");
  const [currency, setCurrency] = useState("USD");
  const [budget, setBudget] = useState("1000");
  const { toast } = useToast();

  const { data: expenses = [] } = useListExpenses();
  const { data: summary } = useGetExpenseSummary();

  function handleSaveProfile() {
    toast({ title: "Profile saved", description: "Your settings have been updated." });
  }

  function handleExportCSV() {
    if (expenses.length === 0) {
      toast({ title: "No data to export", variant: "destructive" });
      return;
    }
    const header = "Title,Amount,Category,Date,Notes";
    const rows = expenses.map(
      (e) =>
        `"${e.title}",${e.amount},"${e.category}","${e.date}","${e.notes ?? ""}"`
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expenseflow-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: `${expenses.length} expenses exported to CSV.` });
  }

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <div className="flex-1 p-6 md:p-8 overflow-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-6"
          >
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-1">Settings</h2>
              <p className="text-muted-foreground">
                Manage your profile, preferences, and data.
              </p>
            </div>

            {/* Profile */}
            <SettingSection icon={User} title="Profile">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/40 to-purple-500/40 border border-white/10 flex items-center justify-center text-2xl font-bold text-white">
                  {displayName.charAt(0)}
                </div>
                <div>
                  <p className="font-medium">{displayName}</p>
                  <p className="text-sm text-muted-foreground">{email}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    Display Name
                  </label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="bg-input/50 border-white/10 focus:border-primary/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    Email
                  </label>
                  <Input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-input/50 border-white/10 focus:border-primary/50"
                  />
                </div>
                <Button
                  onClick={handleSaveProfile}
                  className="bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                >
                  Save Profile
                </Button>
              </div>
            </SettingSection>

            {/* Preferences */}
            <SettingSection icon={Palette} title="Preferences">
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full rounded-md border border-white/10 bg-input/50 px-3 py-2 text-sm focus:border-primary/50 focus:outline-none"
                  >
                    <option value="USD">USD — US Dollar</option>
                    <option value="EUR">EUR — Euro</option>
                    <option value="GBP">GBP — British Pound</option>
                    <option value="JPY">JPY — Japanese Yen</option>
                    <option value="INR">INR — Indian Rupee</option>
                    <option value="CAD">CAD — Canadian Dollar</option>
                    <option value="AUD">AUD — Australian Dollar</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    Monthly Budget Limit ($)
                  </label>
                  <Input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="bg-input/50 border-white/10 focus:border-primary/50"
                    placeholder="Enter your monthly budget"
                  />
                  {summary && Number(budget) > 0 && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>
                          ${summary.monthlyTotal.toFixed(2)} spent
                        </span>
                        <span>
                          {Math.min(
                            100,
                            Math.round((summary.monthlyTotal / Number(budget)) * 100)
                          )}
                          % of ${Number(budget).toLocaleString()}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            summary.monthlyTotal / Number(budget) > 0.9
                              ? "bg-red-400"
                              : summary.monthlyTotal / Number(budget) > 0.7
                              ? "bg-amber-400"
                              : "bg-emerald-400"
                          }`}
                          style={{
                            width: `${Math.min(100, (summary.monthlyTotal / Number(budget)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </SettingSection>

            {/* Notifications */}
            <SettingSection icon={Bell} title="Notifications">
              <Toggle
                label="Budget alerts"
                description="Get notified when you approach your monthly budget limit"
                defaultChecked={true}
              />
              <Toggle
                label="Weekly summary"
                description="Receive a weekly spending report every Monday"
              />
              <Toggle
                label="Unusual spending"
                description="Alert when a transaction is significantly above your average"
                defaultChecked={true}
              />
            </SettingSection>

            {/* Security */}
            <SettingSection icon={Shield} title="Privacy & Security">
              <Toggle
                label="Two-factor authentication"
                description="Add an extra layer of security to your account"
              />
              <Toggle
                label="Session timeout"
                description="Automatically log out after 30 minutes of inactivity"
                defaultChecked={true}
              />
              <Toggle
                label="Data encryption"
                description="Encrypt sensitive financial data at rest"
                defaultChecked={true}
              />
            </SettingSection>

            {/* Data */}
            <SettingSection icon={Database} title="Data Management">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                  <div>
                    <p className="text-sm font-medium">Total Records</p>
                    <p className="text-xs text-muted-foreground">
                      {summary?.transactionCount ?? 0} expenses tracked
                    </p>
                  </div>
                  <span className="text-2xl font-bold tabular-nums text-primary">
                    {summary?.transactionCount ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                  <div>
                    <p className="text-sm font-medium">Categories Used</p>
                    <p className="text-xs text-muted-foreground">
                      Out of {CATEGORIES.length} available
                    </p>
                  </div>
                  <span className="text-2xl font-bold tabular-nums text-accent">
                    {new Set(expenses.map((e) => e.category)).size}
                  </span>
                </div>

                <Button
                  onClick={handleExportCSV}
                  variant="outline"
                  className="w-full border-white/10 hover:bg-white/5 gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export All Data as CSV
                </Button>
              </div>
            </SettingSection>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
