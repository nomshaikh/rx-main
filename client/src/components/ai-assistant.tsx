import { useState } from "react";
import { X, Bot, MessageSquare, Wand2, Network, ChevronDown, ChevronRight, Send, Loader } from "lucide-react";

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

type AssistantMode = "explain" | "regenerate" | "impact";

interface ChatMessage {
  id: string;
  type: "user" | "assistant";
  content: string;
  mode?: AssistantMode;
  timestamp: Date;
}

export default function AIAssistant({ isOpen, onClose }: AIAssistantProps) {
  const [activeMode, setActiveMode] = useState<AssistantMode>("explain");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    explain: true,
    regenerate: false,
    impact: false
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      mode: activeMode,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    // Mock AI response - replace with actual OpenAI integration
    setTimeout(() => {
      const mockResponse = getMockResponse(inputValue, activeMode);
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: mockResponse,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const getMockResponse = (input: string, mode: AssistantMode): string => {
    const lowerInput = input.toLowerCase();
    
    switch (mode) {
      case "explain":
        if (lowerInput.includes("guarantee")) {
          return "Think of a pilot's guarantee like a safety net salary. Even if you only fly 50 hours instead of 85 hours this month, you still get paid for 85 hours. It's the company saying 'We promise you'll make at least $X every month, no matter what happens with scheduling.' This protects pilots from having bad months with few flights.";
        } else if (lowerInput.includes("ulc") || lowerInput.includes("unscheduled line")) {
          return "ULC stands for 'Unscheduled Line of Credit.' Imagine you're a pilot who didn't get a regular route this month - maybe you're on standby or covering for sick pilots. ULC is extra pay to make sure you still earn decent money even without a regular schedule. It's like overtime pay for being flexible.";
        } else if (lowerInput.includes("longevity")) {
          return "Longevity pay is a loyalty bonus. The longer you work for the airline, the more extra money you get each month. Think of it like this: Year 1-5 = $0 extra, Year 6-10 = $200/month extra, Year 15+ = $500/month extra. It rewards pilots for staying with the company long-term.";
        } else if (lowerInput.includes("reserve")) {
          return "Reserve duty means you're 'on call.' Instead of having a set schedule, you wait at home (or hotel) ready to fly when needed. It's like being a substitute teacher - you get paid a minimum amount for being available, plus extra when you actually fly. Some pilots love the flexibility, others prefer knowing their schedule ahead of time.";
        }
        return "I'll explain this in simple terms: A pilot's guarantee is like a minimum salary promise. Even if they don't fly enough hours in a month, they still get paid this base amount. Think of it as job security - the company promises you'll make at least $X per month no matter what.";
        
      case "regenerate":
        if (lowerInput.includes("1400") || lowerInput.includes("1500")) {
          return "✅ **Change Analysis Complete**\n\nUpdating ULC eligibility from 1200-1400 to 1400-1500 hours will:\n\n**📝 Stories to Regenerate:**\n• Story 1: Initialize & Calculate Pro-Rata → Updated eligibility thresholds\n• Story 3: Reserve & ULC Processing → New calculation bands\n• Story 5: Calculate New Hire Pay → Adjusted for higher thresholds\n\n**🚨 Downstream Impacts Flagged:**\n• Story 4: Pay Validations (validation rules need updating)\n• Story 6: Final Processing (summary reports affected)\n• Process Flow: Monthly Pilot Time Data (calculation logic changes)\n\n**💰 Financial Impact:** ~15% reduction in pilots eligible for ULC benefits\n**⏱️ Implementation Time:** 3-4 days development + testing";
        } else if (lowerInput.includes("vacation") || lowerInput.includes("sick")) {
          return "✅ **Vacation Policy Change Analysis**\n\n**📝 Content Regenerated:**\n• Story 3: Vacation & Sick Leave → Updated with new accrual rates\n• Boundary Conditions → Added new 240-hour annual cap\n• Business Rules → Carryover limits modified\n\n**🔗 Connected Changes:**\n• Guarantee calculations (vacation time affects monthly totals)\n• Longevity rules (senior pilots get different accrual rates)\n• New hire processing (prorated vacation in first year)\n\n**📊 Business Impact:** Affects all 450+ active pilots immediately";
        }
        return "I've analyzed your change request. Updating ULC eligibility to 1400-1500 would affect Story 1 (Guarantee Calculations) and Story 3 (Reserve Adjustments). I've flagged 3 downstream stories that need review: Story 4 (Pay Validations), Story 5 (New Hire Rules), and Story 6 (Final Processing).";
        
      case "impact":
        if (lowerInput.includes("guarantee")) {
          return "🔍 **Guarantee Definition Impact Analysis**\n\n**📋 Direct Usage (5 locations):**\n• Story 1: Initialize & Calculate Pro-Rata\n• Story 2: Reserve Guarantee Adjustments  \n• Story 5: New Hire Pay Calculations\n• Entity: Pilot Record (guarantee_amount field)\n• Entity: Pay Statement (monthly_guarantee field)\n\n**🔄 Process Flows Affected (3):**\n• Calculate Monthly Pilot Time Data\n• Reserve & ULC Processing \n• New Hire & Longevity Processing\n\n**🏢 Business Systems Integration:**\n• Payroll System API (guarantee sync)\n• Accounting Reports (budget vs actual)\n• Union Reporting (compliance validation)\n\n**⚠️ Risk Assessment:**\n• HIGH: Pay calculation errors if not coordinated\n• MEDIUM: Historical data comparison issues\n• LOW: Pilot portal display updates needed\n\n**⏱️ Estimated Impact:** 5-7 days full regression testing required";
        } else if (lowerInput.includes("pilot") || lowerInput.includes("employee")) {
          return "🔍 **Pilot Entity Impact Analysis**\n\n**📊 Usage Across System:**\n• Referenced in 8 user stories\n• Core to 12 process flows\n• 347 active pilot records in system\n\n**💼 Business Process Dependencies:**\n• Payroll processing (monthly)\n• Schedule assignments (daily) \n• Compliance reporting (quarterly)\n• Union grievance tracking\n\n**🔗 Entity Relationships:**\n• 1:Many → Guarantees (monthly records)\n• 1:Many → Pay Statements \n• 1:1 → Seniority Records\n• Many:Many → Rotations & Schedules\n\n**⚡ Change Ripple Effects:**\n• Adding field: 2-3 days (UI updates needed)\n• Removing field: 5-7 days (data migration + validation)\n• Changing validation: 1-2 days (business rule updates)";
        } else if (lowerInput.includes("status") || lowerInput.includes("code")) {
          return "🔍 **Status Code Impact Analysis**\n\n**🎯 System-Wide Usage:**\n• 15 different status codes in active use\n• Referenced across 6 stories and 8 process flows\n• Critical for guarantee eligibility determination\n\n**📋 Key Status Codes:**\n• ACTIVE → 89% of pilots (normal operations)\n• RESERVE → 8% of pilots (on-call duty)\n• LOA → 2% of pilots (leave of absence) \n• TRAINING → 1% of pilots (recertification)\n\n**⚠️ Change Impact Scenarios:**\n• New Status Code: LOW impact (add to validation lists)\n• Remove Status Code: HIGH impact (data cleanup required)\n• Change Status Logic: CRITICAL (affects pay calculations)\n\n**🔧 Technical Dependencies:**\n• Payroll calculation engine\n• Scheduling system integration\n• HR management portal\n• Compliance audit trail";
        }
        return "If the Guarantee definition changes, it would impact: \n• 5 user stories directly reference it\n• 3 process flows use guarantee calculations\n• 2 entities (Pilot Record, Pay Statement) store guarantee data\n• Estimated 2-3 days of development work across affected components";
        
      default:
        return "I'm here to help explain, regenerate, or analyze impacts. What would you like to know?";
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-6 top-24 w-96 h-[600px] bg-card border border-border rounded-lg shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <Bot className="w-5 h-5 text-primary" />
          <h3 className="font-medium text-foreground">AI Business Assistant</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-muted rounded-sm transition-colors"
          data-testid="button-close-ai"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Mode Selector */}
      <div className="p-4 border-b border-border space-y-3">
        {/* Explain Mode */}
        <div>
          <button
            onClick={() => toggleSection("explain")}
            className="flex items-center justify-between w-full text-left"
          >
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">Explain in Plain English</span>
            </div>
            {expandedSections.explain ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          {expandedSections.explain && (
            <div className="ml-6 mt-2">
              <p className="text-xs text-muted-foreground mb-2">Click any rule → "Explain to me like I'm a new pilot"</p>
              <button
                onClick={() => setActiveMode("explain")}
                className={`px-3 py-1 text-xs rounded ${activeMode === "explain" ? "bg-blue-100 text-blue-700" : "bg-muted text-muted-foreground"}`}
              >
                Activate Explain Mode
              </button>
            </div>
          )}
        </div>

        {/* Regenerate Mode */}
        <div>
          <button
            onClick={() => toggleSection("regenerate")}
            className="flex items-center justify-between w-full text-left"
          >
            <div className="flex items-center space-x-2">
              <Wand2 className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium">Regenerate with Change</span>
            </div>
            {expandedSections.regenerate ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          {expandedSections.regenerate && (
            <div className="ml-6 mt-2">
              <p className="text-xs text-muted-foreground mb-2">Input changes → regenerate stories & flag impacts</p>
              <button
                onClick={() => setActiveMode("regenerate")}
                className={`px-3 py-1 text-xs rounded ${activeMode === "regenerate" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}
              >
                Activate Regenerate Mode
              </button>
            </div>
          )}
        </div>

        {/* Impact Analyzer */}
        <div>
          <button
            onClick={() => toggleSection("impact")}
            className="flex items-center justify-between w-full text-left"
          >
            <div className="flex items-center space-x-2">
              <Network className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-medium">Impact Analyzer</span>
            </div>
            {expandedSections.impact ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          {expandedSections.impact && (
            <div className="ml-6 mt-2">
              <p className="text-xs text-muted-foreground mb-2">Analyze ripple effects across stories, flows & entities</p>
              <button
                onClick={() => setActiveMode("impact")}
                className={`px-3 py-1 text-xs rounded ${activeMode === "impact" ? "bg-purple-100 text-purple-700" : "bg-muted text-muted-foreground"}`}
              >
                Activate Impact Mode
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-muted-foreground text-sm py-8">
            <Bot className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
            <p>Choose a mode above and start asking questions!</p>
            <p className="mt-2 text-xs">Try: "Explain guarantee rules" or "What if we change ULC to 1500?"</p>
          </div>
        )}
        
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-lg ${
                message.type === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground"
              }`}
            >
              <p className="text-sm leading-relaxed">{message.content}</p>
              <p className="text-xs opacity-70 mt-1">
                {message.timestamp.toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-muted p-3 rounded-lg">
              <div className="flex items-center space-x-2">
                <Loader className="w-4 h-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">AI is thinking...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border">
        {messages.length > 0 && (
          <button
            onClick={clearMessages}
            className="text-xs text-muted-foreground hover:text-foreground mb-3"
          >
            Clear conversation
          </button>
        )}
        <div className="flex space-x-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Ask in ${activeMode} mode...`}
            className="flex-1 px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
            data-testid="input-ai-chat"
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="px-3 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}