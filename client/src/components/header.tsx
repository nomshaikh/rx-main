import { Search, Home, BookOpen, Database, Workflow, RotateCcw, Settings, Library, LogOut, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  onTraceabilityClick: () => void;
  onEntitiesClick: () => void;
  onHomeClick: () => void;
  onGlossaryClick: () => void;
}

export default function Header({ onTraceabilityClick, onEntitiesClick, onHomeClick, onGlossaryClick }: HeaderProps) {
  const { user, logout, isLoggingOut } = useAuth();

  return (
    <header className="bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-6 py-4">
        {/* Top Row - Main Navigation */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-8">
            {/* Home Button */}
            <button 
              onClick={onHomeClick}
              className="flex items-center space-x-2 text-lg font-medium text-foreground hover:text-primary transition-colors"
              data-testid="button-home"
            >
              <Home className="w-5 h-5" />
              <span>RapidX Blueprint for Specs</span>
            </button>
            
            {/* As-is / Would-be Toggle */}
            <div className="flex items-center bg-muted/30 rounded-md p-1">
              <button className="text-sm font-medium text-foreground px-3 py-1 bg-white rounded shadow-sm border border-border">As-is</button>
              <button className="text-sm font-normal text-muted-foreground px-3 py-1 hover:text-foreground transition-colors">Would-be</button>
            </div>
          </div>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="flex items-center space-x-2" data-testid="button-user-menu">
                <User className="w-4 h-4" />
                <span className="text-sm">{user?.username}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem className="text-sm">
                <User className="w-4 h-4 mr-2" />
                Signed in as {user?.username}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={logout}
                disabled={isLoggingOut}
                className="text-sm text-red-600 hover:text-red-700 hover:bg-red-50"
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                {isLoggingOut ? "Signing out..." : "Sign out"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Bottom Row - Search and Trace Matrix */}
        <div className="flex items-center justify-between">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              className="w-80 pl-9 pr-3 py-2 text-sm bg-background border border-border rounded-md placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50"
              data-testid="input-search"
            />
          </div>
          
          {/* Actions */}
          <div className="flex items-center space-x-3">
            {/* Glossary Explorer */}
            <button 
              className="flex items-center space-x-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2 hover:bg-muted/50 rounded-md"
              onClick={onGlossaryClick}
              data-testid="button-glossary-explorer"
            >
              <Library className="w-4 h-4" />
              <span>Glossary Explorer</span>
            </button>
            
            {/* Trace Matrix */}
            <button 
              className="flex items-center space-x-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2 hover:bg-muted/50 rounded-md"
              onClick={onTraceabilityClick}
              data-testid="button-trace-matrix"
            >
              <Workflow className="w-4 h-4" />
              <span>Trace Matrix</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}