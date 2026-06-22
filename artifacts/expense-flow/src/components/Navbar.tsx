import { Bell, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Navbar() {
  return (
    <header className="h-16 border-b border-white/10 bg-background/50 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold md:hidden">ExpenseFlow</h1>
      </div>
      
      <div className="flex items-center gap-4">
        <button className="p-2 rounded-full text-muted-foreground hover:bg-white/10 hover:text-foreground transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <div className="h-8 w-px bg-white/10 mx-2" />
        <div className="flex items-center gap-3 cursor-pointer">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium leading-none text-foreground">Jane Doe</p>
            <p className="text-xs text-muted-foreground mt-1">jane@example.com</p>
          </div>
          <Avatar className="h-9 w-9 border border-white/10">
            <AvatarImage src="" />
            <AvatarFallback className="bg-primary/20 text-primary">JD</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
