import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, ChevronDown, ArrowRight, Workflow, GitBranch, BookText, PanelLeftClose, PanelLeftOpen, Search, Filter } from "lucide-react";
import { useLocation } from "wouter";
import Header from "@/components/header";
import CapabilityHierarchyPanel from "@/components/capability-hierarchy-panel";
import type { Capability, ProcessFlow } from "@shared/schema";

interface CapabilityNode {
  id: string;
  name: string;
  description: string;
  symbol: string;
  subCapabilities: Array<{name: string; processFlowCount: number}>;
  processFlows?: ProcessFlow[];
}

export default function Landing() {
  const [, setLocation] = useLocation();
  const [selectedCapability, setSelectedCapability] = useState<string>("");
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<"overview" | "dependencies" | "journeys" | "rules" | "entities">("overview");
  const [isLeftPanelCollapsed, setIsLeftPanelCollapsed] = useState<boolean>(false);
  const [rulesSearchTerm, setRulesSearchTerm] = useState<string>("");
  const [rulesFilterType, setRulesFilterType] = useState<string>("all");
  const [expandedRuleSections, setExpandedRuleSections] = useState<Record<string, boolean>>({});

  const { data: capabilities } = useQuery<Capability[]>({
    queryKey: ["/api/capabilities"],
  });

  const { data: processFlows } = useQuery<ProcessFlow[]>({
    queryKey: ["/api/process-flows"],
  });

  // Capability symbols mapping
  const getCapabilitySymbol = (capabilityName: string): string => {
    if (capabilityName.includes("Payroll") || capabilityName.includes("Benefits")) return "B";
    if (capabilityName.includes("Flight") || capabilityName.includes("Operations")) return "E";
    if (capabilityName.includes("Compliance") || capabilityName.includes("Audit")) return "S";
    return "B"; // Default to Business
  };

  // Create capability hierarchy from real data
  const capabilityHierarchy: CapabilityNode[] = capabilities?.map(cap => ({
    id: cap.id,
    name: cap.name,
    description: cap.description,
    symbol: getCapabilitySymbol(cap.name),
    subCapabilities: cap.subCapabilities.map(subCap => ({
      name: subCap,
      processFlowCount: Math.floor(Math.random() * 5) + 1 // Mock process flow count for now
    }))
  })) || [];

  // Set default selection to first capability when data loads
  const runPilotPayrollCap = capabilities?.find(cap => cap.name === "Run Pilot Payroll");
  
  // Initialize state when data loads
  if (runPilotPayrollCap && !selectedCapability) {
    setSelectedCapability(runPilotPayrollCap.id);
    setExpandedNodes({ [runPilotPayrollCap.id]: true });
  }

  const toggleExpanded = (nodeId: string) => {
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  const handleCapabilitySelect = (capabilityId: string) => {
    setSelectedCapability(capabilityId);
    setActiveTab("overview");
  };

  const handleEnterPortal = () => {
    setLocation("/portal");
  };

  const handleSubCapabilityClick = (capabilityId: string, subCapabilityName: string) => {
    // Navigate to portal with specific capability and sub-capability context
    setLocation(`/portal?capability=${capabilityId}&subCapability=${encodeURIComponent(subCapabilityName)}`);
  };

  // Header navigation handlers
  const navigateToTraceability = () => {
    setLocation("/portal");
  };

  const navigateToEntities = () => {
    setLocation("/portal");
  };

  const navigateToHome = () => {
    // Already on home/landing page
  };

  const navigateToGlossary = () => {
    setLocation("/portal");
  };

  const selectedCapabilityData = capabilityHierarchy.find(cap => cap.id === selectedCapability);

  // Show loading state while data is being fetched
  if (!capabilities || capabilities.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading capabilities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header 
        onTraceabilityClick={navigateToTraceability}
        onEntitiesClick={navigateToEntities}
        onHomeClick={navigateToHome}
        onGlossaryClick={navigateToGlossary}
      />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-8 h-[calc(100vh-140px)]">
          {/* Left Panel - Navigation */}
          <CapabilityHierarchyPanel
            isCollapsed={isLeftPanelCollapsed}
            onToggleCollapse={() => setIsLeftPanelCollapsed(!isLeftPanelCollapsed)}
            selectedCapability={selectedCapability}
            onCapabilitySelect={handleCapabilitySelect}
            onSubCapabilityClick={handleSubCapabilityClick}
          />

          {/* Main Panel - Capability Summary */}
          <div className="flex-1 bg-card border border-border rounded-lg p-8 overflow-y-auto">
            {selectedCapabilityData && (
              <>
                {/* Header */}
                <div className="mb-8">
                  <h1 className="text-xl font-medium text-foreground mb-3">
                    {selectedCapabilityData.name}
                  </h1>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedCapabilityData.description}
                  </p>
                </div>

                {/* Quick Action Tabs */}
                <div className="flex items-center space-x-1 mb-8 bg-muted/30 rounded-md p-1 w-fit">
                  <button
                    onClick={() => setActiveTab("overview")}
                    className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
                      activeTab === "overview"
                        ? "bg-white shadow-sm text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    data-testid="tab-overview"
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab("dependencies")}
                    className={`flex items-center space-x-1 px-4 py-2 text-sm font-medium rounded transition-colors ${
                      activeTab === "dependencies"
                        ? "bg-white shadow-sm text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    data-testid="tab-dependencies"
                  >
                    <GitBranch className="w-3 h-3" />
                    <span>Dependencies</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("journeys")}
                    className={`flex items-center space-x-1 px-4 py-2 text-sm font-medium rounded transition-colors ${
                      activeTab === "journeys"
                        ? "bg-white shadow-sm text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    data-testid="tab-journeys"
                  >
                    <Workflow className="w-3 h-3" />
                    <span>Journeys</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("rules")}
                    className={`flex items-center space-x-1 px-4 py-2 text-sm font-medium rounded transition-colors ${
                      activeTab === "rules"
                        ? "bg-white shadow-sm text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    data-testid="tab-rules"
                  >
                    <BookText className="w-3 h-3" />
                    <span>Rules Catalog</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("entities")}
                    className={`flex items-center space-x-1 px-4 py-2 text-sm font-medium rounded transition-colors ${
                      activeTab === "entities"
                        ? "bg-white shadow-sm text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    data-testid="tab-entities"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                      <line x1="16" y1="2" x2="16" y2="6"/>
                      <line x1="8" y1="2" x2="8" y2="6"/>
                      <line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                    <span>Entities</span>
                  </button>
                </div>

                {/* Tab Content */}
                {activeTab === "overview" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-base font-medium text-foreground mb-4">Sub-Capabilities</h3>
                      <div className="grid grid-cols-2 gap-4">
                        {selectedCapabilityData.subCapabilities.map((subCap) => (
                          <button
                            key={subCap.name}
                            onClick={() => handleSubCapabilityClick(selectedCapabilityData.id, subCap.name)}
                            className="p-4 bg-background border border-border rounded-lg hover:shadow-sm transition-all cursor-pointer group text-left w-full"
                            data-testid={`subcap-${subCap.name.replace(/\s+/g, '-').toLowerCase()}`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <div className="w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-medium">
                                  {selectedCapabilityData.symbol}
                                </div>
                                <h4 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                                  {subCap.name}
                                </h4>
                              </div>
                              <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
                            </div>
                            <div className="flex items-center justify-between">
                              <p className="text-xs text-muted-foreground">
                                Detailed workflows & user stories
                              </p>
                              <div className="flex items-center space-x-1">
                                <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
                                <span className="text-xs text-muted-foreground">{subCap.processFlowCount} flows</span>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wide">Sub-Capabilities</div>
                        <div className="text-sm font-medium text-foreground">{selectedCapabilityData.subCapabilities.length}</div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wide">Process Flows</div>
                        <div className="text-sm font-medium text-foreground">{selectedCapabilityData.subCapabilities.reduce((acc, sub) => acc + sub.processFlowCount, 0)}</div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wide">Functionalities</div>
                        <div className="text-sm font-medium text-foreground">12</div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "dependencies" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-base font-medium text-foreground mb-4">Dependencies</h3>
                      <p className="text-xs text-muted-foreground mb-6">
                        How <span className="font-medium text-foreground">{selectedCapabilityData.name}</span> connects to other capabilities
                      </p>
                    </div>

                    {/* Unified Dependency Flow */}
                    <div className="bg-background rounded-lg p-8 border border-border">
                      <div className="flex flex-col items-center space-y-8">
                        {/* Event Triggers at Top */}
                        <div className="flex items-center space-x-8">
                          <div className="text-center">
                            <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3">
                              <div className="text-sm font-medium text-orange-700">(Event) New Hire</div>
                            </div>
                          </div>
                          
                          <div className="flex flex-col space-y-4">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-1">
                                <div className="w-6 h-px border-b border-dashed border-foreground"></div>
                                <ArrowRight className="w-3 h-3 text-foreground" />
                                <span className="text-xs text-muted-foreground">triggers</span>
                              </div>
                              <div className={`border rounded-lg px-3 py-2 text-xs cursor-pointer hover:bg-muted/30 transition-colors ${
                                selectedCapabilityData.name === "Run Pilot Payroll" 
                                  ? "bg-primary/10 border-primary/20 font-medium text-primary" 
                                  : "bg-muted/20 border-border"
                              }`}>
                                Payroll
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-1">
                                <div className="w-6 h-px border-b border-dashed border-foreground"></div>
                                <ArrowRight className="w-3 h-3 text-foreground" />
                                <span className="text-xs text-muted-foreground">triggers</span>
                              </div>
                              <div className={`border rounded-lg px-3 py-2 text-xs cursor-pointer hover:bg-muted/30 transition-colors ${
                                selectedCapabilityData.name === "Benefits Administration" 
                                  ? "bg-primary/10 border-primary/20 font-medium text-primary" 
                                  : "bg-muted/20 border-border"
                              }`}>
                                Benefits
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Main Flow */}
                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <div className={`border rounded-lg px-4 py-3 cursor-pointer hover:bg-muted/30 transition-colors ${
                              selectedCapabilityData.name === "Flight Operations" 
                                ? "bg-primary/10 border-primary/20" 
                                : "bg-muted/20 border-border"
                            }`}>
                              <div className="text-sm font-medium text-foreground">Flight Ops</div>
                              <div className="text-xs text-muted-foreground">(Crew Assignments)</div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-1">
                            <div className="w-8 h-px bg-foreground"></div>
                            <ArrowRight className="w-3 h-3 text-foreground" />
                            <span className="text-xs text-muted-foreground">(D) consumes</span>
                          </div>

                          <div className="text-center">
                            <div className={`border rounded-lg px-4 py-3 cursor-pointer hover:bg-muted/30 transition-colors ${
                              selectedCapabilityData.name === "Run Pilot Payroll" 
                                ? "bg-primary/10 border-primary/20" 
                                : "bg-muted/20 border-border"
                            }`}>
                              <div className="text-sm font-medium text-foreground">Payroll</div>
                              <div className="text-xs text-muted-foreground">(Time & Pay Calc)</div>
                            </div>
                          </div>
                        </div>

                        {/* Vertical Flow Down */}
                        <div className="flex flex-col items-center space-y-2">
                          <div className="w-px h-6 bg-foreground"></div>
                          <div className="flex items-center space-x-1">
                            <ArrowRight className="w-3 h-3 text-foreground rotate-90" />
                            <span className="text-xs text-muted-foreground">(M) triggers</span>
                          </div>
                          <div className="w-px h-6 bg-foreground"></div>
                        </div>

                        <div className="text-center">
                          <div className={`border rounded-lg px-4 py-3 cursor-pointer hover:bg-muted/30 transition-colors ${
                            selectedCapabilityData.name === "Audit & Dispute Mgmt" 
                              ? "bg-primary/10 border-primary/20" 
                              : "bg-muted/20 border-border"
                          }`}>
                            <div className="text-sm font-medium text-foreground">Audit & Dispute</div>
                            <div className="text-xs text-muted-foreground">(Pay Review)</div>
                          </div>
                        </div>

                        {/* Vertical Flow Down */}
                        <div className="flex flex-col items-center space-y-2">
                          <div className="w-px h-6 bg-foreground"></div>
                          <div className="flex items-center space-x-1">
                            <ArrowRight className="w-3 h-3 text-foreground rotate-90" />
                            <span className="text-xs text-muted-foreground">(M) triggers</span>
                          </div>
                          <div className="w-px h-6 bg-foreground"></div>
                        </div>

                        <div className="text-center relative">
                          <div className={`border rounded-lg px-4 py-3 cursor-pointer hover:bg-muted/30 transition-colors ${
                            selectedCapabilityData.name === "Compliance Monitoring" 
                              ? "bg-primary/10 border-primary/20" 
                              : "bg-muted/20 border-border"
                          }`}>
                            <div className="text-sm font-medium text-foreground">Compliance Monitoring</div>
                            <div className="text-xs text-muted-foreground">(Regulatory Review)</div>
                          </div>

                          {/* Feedback Loop */}
                          <div className="absolute top-1/2 -right-32 flex items-center space-x-2">
                            <div className="w-8 h-px border-b border-dotted border-foreground"></div>
                            <div className="flex items-center space-x-1">
                              <ArrowRight className="w-3 h-3 text-foreground" />
                              <span className="text-xs text-muted-foreground">(E) feedback</span>
                            </div>
                            <div className="text-xs text-muted-foreground">back to Payroll</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "journeys" && (
                  <div className="py-8 text-center text-muted-foreground">
                    <Workflow className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>User journey mapping coming soon...</p>
                  </div>
                )}

                {activeTab === "rules" && (
                  <div className="space-y-6">
                    {/* Search & Filter Header */}
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-base font-medium text-foreground mb-1">Business Rules Catalog</h3>
                        <p className="text-xs text-muted-foreground">
                          Plain-English business rules for <span className="font-medium text-foreground">{selectedCapabilityData.name}</span>
                        </p>
                      </div>
                      <div className="flex items-center space-x-3">
                        {/* Search */}
                        <div className="relative">
                          <Search className="w-3 h-3 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                          <input
                            type="text"
                            placeholder="Search rules..."
                            value={rulesSearchTerm}
                            onChange={(e) => setRulesSearchTerm(e.target.value)}
                            className="pl-8 pr-3 py-2 text-sm border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary w-48"
                            data-testid="rules-search"
                          />
                        </div>
                        {/* Filter */}
                        <div className="relative">
                          <Filter className="w-3 h-3 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                          <select
                            value={rulesFilterType}
                            onChange={(e) => setRulesFilterType(e.target.value)}
                            className="pl-8 pr-8 py-2 text-sm border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary appearance-none cursor-pointer"
                            data-testid="rules-filter"
                          >
                            <option value="all">All Types</option>
                            <option value="calculation">Calculation</option>
                            <option value="eligibility">Eligibility</option>
                            <option value="compliance">Compliance</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Rules Content - Clean Apple Style */}
                    <div className="space-y-12">
                      {selectedCapabilityData.name === "Run Pilot Payroll" && (
                        <>
                          {/* Advance Payroll Sub-Capability */}
                          <div>
                            <div className="flex items-center justify-between mb-6">
                              <h4 className="text-base font-medium text-foreground">Advance Payroll</h4>
                              <span className="text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">(2 rules)</span>
                            </div>
                            <div className="space-y-4">
                              <div className="border-l-3 border-blue-200 bg-blue-50/20 pl-6 py-3 rounded-r-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-blue-900">Pro-Rata Reserve Guarantee</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-blue-100 px-2 py-0.5 rounded-full">Calculation</span>
                                </div>
                                <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                                  a7f8e9d1-2b3c-4d5e-6f7g-8h9i0j1k2l3m
                                </div>
                                <p className="text-sm text-foreground mb-3">
                                  For new hires after 2023, credit 150 minutes per day.
                                </p>
                                <div className="text-xs text-muted-foreground">
                                  Applied In: Advance Payroll → Calculate Monthly Pilot Time Data & Payroll → 
                                  <button 
                                    onClick={() => setLocation("/portal")}
                                    className="text-foreground hover:underline font-medium ml-1"
                                    data-testid="story-link-pro-rata"
                                  >
                                    Initialize & Calculate Pro-Rata Reserve Guarantee
                                  </button>
                                </div>
                              </div>

                              <div className="border-l-3 border-blue-200 bg-blue-50/20 pl-6 py-3 rounded-r-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-blue-900">Daily Schedule Decrement</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-blue-100 px-2 py-0.5 rounded-full">Calculation</span>
                                </div>
                                <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                                  b8g9f0e2-3c4d-5e6f-7g8h-9i0j1k2l3m4n
                                </div>
                                <p className="text-sm text-foreground mb-3">
                                  Deduct guarantee for each duty day flown with valid status.
                                </p>
                                <div className="text-xs text-muted-foreground">
                                  Applied In: Advance Payroll → Calculate Monthly Pilot Time Data & Payroll → 
                                  <button 
                                    onClick={() => setLocation("/portal")}
                                    className="text-foreground hover:underline font-medium ml-1"
                                    data-testid="story-link-schedule-decrement"
                                  >
                                    Daily Schedule Decrements
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* New Hire & Longevity Sub-Capability */}
                          <div>
                            <div className="flex items-center justify-between mb-6">
                              <h4 className="text-base font-medium text-foreground">New Hire & Longevity</h4>
                              <span className="text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">(2 rules)</span>
                            </div>
                            <div className="space-y-4">
                              <div className="border-l-3 border-green-200 bg-green-50/20 pl-6 py-3 rounded-r-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-green-900">Longevity Adjustment</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-green-100 px-2 py-0.5 rounded-full">Eligibility</span>
                                </div>
                                <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                                  c9h0g1f3-4d5e-6f7g-8h9i-0j1k2l3m4n5o
                                </div>
                                <p className="text-sm text-foreground mb-3">
                                  Increase guarantee for pilots reaching longevity milestones.
                                </p>
                                <div className="text-xs text-muted-foreground">
                                  Applied In: New Hire & Longevity → Manage New Hire & Longevity Adjustments → 
                                  <button 
                                    onClick={() => setLocation("/portal")}
                                    className="text-foreground hover:underline font-medium ml-1"
                                    data-testid="story-link-longevity"
                                  >
                                    Apply Longevity & New-Hire Rules
                                  </button>
                                </div>
                              </div>

                              <div className="border-l-3 border-green-200 bg-green-50/20 pl-6 py-3 rounded-r-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-green-900">New Hire Probation Period</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-green-100 px-2 py-0.5 rounded-full">Eligibility</span>
                                </div>
                                <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                                  d0i1h2g4-5e6f-7g8h-9i0j-1k2l3m4n5o6p
                                </div>
                                <p className="text-sm text-foreground mb-3">
                                  New hires receive reduced guarantee during first 6 months.
                                </p>
                                <div className="text-xs text-muted-foreground">
                                  Applied In: New Hire & Longevity → Manage New Hire & Longevity Adjustments → 
                                  <button 
                                    onClick={() => setLocation("/portal")}
                                    className="text-foreground hover:underline font-medium ml-1"
                                    data-testid="story-link-new-hire"
                                  >
                                    Apply Longevity & New-Hire Rules
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Bid Period Close Sub-Capability */}
                          <div>
                            <div className="flex items-center justify-between mb-6">
                              <h4 className="text-base font-medium text-foreground">Bid Period Close</h4>
                              <span className="text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">(2 rules)</span>
                            </div>
                            <div className="space-y-4">
                              <div className="border-l-3 border-orange-200 bg-orange-50/20 pl-6 py-3 rounded-r-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-orange-900">Monthly Cutoff Validation</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-orange-100 px-2 py-0.5 rounded-full">Compliance</span>
                                </div>
                                <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                                  e1j2i3h5-6f7g-8h9i-0j1k-2l3m4n5o6p7q
                                </div>
                                <p className="text-sm text-foreground mb-3">
                                  Lock payroll calculations 48 hours before month-end.
                                </p>
                                <div className="text-xs text-muted-foreground">
                                  Applied In: Bid Period Close → Calculate Monthly Pilot Time Data & Payroll → 
                                  <button 
                                    onClick={() => setLocation("/portal")}
                                    className="text-foreground hover:underline font-medium ml-1"
                                    data-testid="story-link-cutoff"
                                  >
                                    Exception Handling (Negative Pro-Rata Prevention)
                                  </button>
                                </div>
                              </div>

                              <div className="border-l-3 border-blue-200 bg-blue-50/20 pl-6 py-3 rounded-r-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-blue-900">Final Pay Calculations</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-blue-100 px-2 py-0.5 rounded-full">Calculation</span>
                                </div>
                                <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                                  f2k3j4i6-7g8h-9i0j-1k2l-3m4n5o6p7q8r
                                </div>
                                <p className="text-sm text-foreground mb-3">
                                  Apply all adjustments and verify totals before final processing.
                                </p>
                                <div className="text-xs text-muted-foreground">
                                  Applied In: Bid Period Close → Calculate Monthly Pilot Time Data & Payroll → 
                                  <button 
                                    onClick={() => setLocation("/portal")}
                                    className="text-foreground hover:underline font-medium ml-1"
                                    data-testid="story-link-final-calc"
                                  >
                                    Finalize Guarantee & Initialize Pay Statements
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {selectedCapabilityData.name === "Audit & Dispute Mgmt" && (
                        <>
                          {/* Pay Statement View Sub-Capability */}
                          <div>
                            <div className="flex items-center justify-between mb-6">
                              <h4 className="text-base font-medium text-foreground">Pay Statement View</h4>
                              <span className="text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">(1 rule)</span>
                            </div>
                            <div className="space-y-4">
                              <div className="border-l-3 border-orange-200 bg-orange-50/20 pl-6 py-3 rounded-r-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-orange-900">Pay Statement Validation</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-orange-100 px-2 py-0.5 rounded-full">Compliance</span>
                                </div>
                                <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                                  g3l4k5j7-8h9i-0j1k-2l3m-4n5o6p7q8r9s
                                </div>
                                <p className="text-sm text-foreground mb-3">
                                  Cross-check payroll credits with final pay slip totals.
                                </p>
                                <div className="text-xs text-muted-foreground">
                                  Applied In: Pay Statement View → Audit & Dispute Processing → 
                                  <button 
                                    onClick={() => setLocation("/portal")}
                                    className="text-foreground hover:underline font-medium ml-1"
                                    data-testid="story-link-validation"
                                  >
                                    Vacation / Sick Adjustments
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Dispute Workflow Sub-Capability */}
                          <div>
                            <div className="flex items-center justify-between mb-6">
                              <h4 className="text-base font-medium text-foreground">Dispute Workflow</h4>
                              <span className="text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">(1 rule)</span>
                            </div>
                            <div className="space-y-4">
                              <div className="border-l-3 border-green-200 bg-green-50/20 pl-6 py-3 rounded-r-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-green-900">Dispute Window</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-green-100 px-2 py-0.5 rounded-full">Eligibility</span>
                                </div>
                                <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                                  h4m5l6k8-9i0j-1k2l-3m4n-5o6p7q8r9s0t
                                </div>
                                <p className="text-sm text-foreground mb-3">
                                  Pilots can dispute pay within 30 days of statement issue.
                                </p>
                                <div className="text-xs text-muted-foreground">
                                  Applied In: Dispute Workflow → Audit & Dispute Processing → 
                                  <button 
                                    onClick={() => setLocation("/portal")}
                                    className="text-foreground hover:underline font-medium ml-1"
                                    data-testid="story-link-dispute"
                                  >
                                    Status Code Overrides
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {selectedCapabilityData.name === "Compliance Monitoring" && (
                        <>
                          {/* Regulatory Audits Sub-Capability */}
                          <div>
                            <div className="flex items-center justify-between mb-6">
                              <h4 className="text-base font-medium text-foreground">Regulatory Audits</h4>
                              <span className="text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">(2 rules)</span>
                            </div>
                            <div className="space-y-4">
                              <div className="border-l-3 border-orange-200 bg-orange-50/20 pl-6 py-3 rounded-r-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-orange-900">Certification Check</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-orange-100 px-2 py-0.5 rounded-full">Compliance</span>
                                </div>
                                <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                                  i5n6m7l9-0j1k-2l3m-4n5o-6p7q8r9s0t1u
                                </div>
                                <p className="text-sm text-foreground mb-3">
                                  Block payroll if pilot certification is expired.
                                </p>
                                <div className="text-xs text-muted-foreground">
                                  Applied In: Regulatory Audits → Compliance Validation Flow → 
                                  <button 
                                    onClick={() => setLocation("/portal")}
                                    className="text-foreground hover:underline font-medium ml-1"
                                    data-testid="story-link-certification"
                                  >
                                    Exception Handling (Negative Pro-Rata Prevention)
                                  </button>
                                </div>
                              </div>

                              <div className="border-l-3 border-orange-200 bg-orange-50/20 pl-6 py-3 rounded-r-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-orange-900">Flight Hours Limit</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground bg-orange-100 px-2 py-0.5 rounded-full">Compliance</span>
                                </div>
                                <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                                  j6o7n8m0-1k2l-3m4n-5o6p-7q8r9s0t1u2v
                                </div>
                                <p className="text-sm text-foreground mb-3">
                                  Cap monthly flight hours at FAA regulatory maximum.
                                </p>
                                <div className="text-xs text-muted-foreground">
                                  Applied In: Regulatory Audits → Cert Tracking & Training → 
                                  <button 
                                    onClick={() => setLocation("/portal")}
                                    className="text-foreground hover:underline font-medium ml-1"
                                    data-testid="story-link-flight-hours"
                                  >
                                    Adjust Line Guarantees by Rotation Type
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {(selectedCapabilityData.name === "Flight Operations" || selectedCapabilityData.name === "Benefits Administration") && (
                        <div className="py-12 text-center text-muted-foreground">
                          <p className="text-sm">Business rules for {selectedCapabilityData.name} will be defined during implementation.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === "entities" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-base font-medium text-foreground mb-4">Primary Entities</h3>
                      <p className="text-xs text-muted-foreground mb-6">
                        Core data entities used in <span className="font-medium text-foreground">{selectedCapabilityData.name}</span> and their lifecycle impact
                      </p>
                    </div>

                    {/* Entities Table */}
                    <div className="bg-background rounded-lg border border-border overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-muted/30">
                          <tr>
                            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Entity</th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Lifecycle Actions</th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Supporting Entities</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {selectedCapabilityData.name === "Run Pilot Payroll" && (
                            <>
                              <tr className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-foreground">Pilot Record</div>
                                  <div className="text-xs text-muted-foreground">Core pilot information & status</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Active
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground">Crew Assignment, Aircraft Schedule</td>
                              </tr>
                              <tr className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-foreground">Bid Period Config</div>
                                  <div className="text-xs text-muted-foreground">Monthly scheduling parameters</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    Rostered
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground">Calendar Template, Holiday Schedule</td>
                              </tr>
                              <tr className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-foreground">Guarantee Rules</div>
                                  <div className="text-xs text-muted-foreground">Minimum pay guarantee logic</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                    Qualified
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground">Contract Terms, Pay Scale</td>
                              </tr>
                              <tr className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-foreground">Rotation Schedule</div>
                                  <div className="text-xs text-muted-foreground">Flight assignments & rotations</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                    Flying
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground">Flight Legs, Duty Periods</td>
                              </tr>
                              <tr className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-foreground">Pay Statement</div>
                                  <div className="text-xs text-muted-foreground">Final calculated pay output</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                    PostFlight
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground">Tax Data, Benefits Deduction</td>
                              </tr>
                            </>
                          )}

                          {selectedCapabilityData.name === "Audit & Dispute Mgmt" && (
                            <>
                              <tr className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-foreground">Pay Statement</div>
                                  <div className="text-xs text-muted-foreground">Generated payroll statements</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                    PostFlight
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground">Pilot Record, Payroll Output</td>
                              </tr>
                              <tr className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-foreground">Dispute Case</div>
                                  <div className="text-xs text-muted-foreground">Pay dispute tracking & resolution</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                    Suspended
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground">Communication Log, Evidence File</td>
                              </tr>
                              <tr className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-foreground">Audit Trail</div>
                                  <div className="text-xs text-muted-foreground">Change history & approvals</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    Onboarded
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground">User Session, System Change</td>
                              </tr>
                            </>
                          )}

                          {(selectedCapabilityData.name === "Flight Operations" || selectedCapabilityData.name === "Compliance Monitoring" || selectedCapabilityData.name === "Benefits Administration") && (
                            <>
                              <tr className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-foreground">Pilot Record</div>
                                  <div className="text-xs text-muted-foreground">Master pilot data</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                    Registered
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground">Employee ID, Contact Info</td>
                              </tr>
                              <tr className="hover:bg-muted/20">
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-foreground">Status Code</div>
                                  <div className="text-xs text-muted-foreground">Operational status indicators</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                    Training
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-xs text-foreground">Activity Log, System Event</td>
                              </tr>
                            </>
                          )}
                        </tbody>
                      </table>
                    </div>

                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}