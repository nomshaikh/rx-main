import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Monitor, Zap, Calendar, Workflow, List, Network, Search, Filter, X, Check } from "lucide-react";
import EntityFooter from "@/components/entity-footer";
import type { ProcessFlow, Capability } from "@shared/schema";

interface ProcessFlowsProps {
  capabilityId: string;
  subCapability?: string;
  onProcessFlowClick: (processFlowId: string) => void;
  onEntityClick?: (entity: string) => void;
}

function ProcessFlowIcon({ type }: { type: string }) {
  const baseClasses = "w-4 h-4";
  
  switch (type) {
    case "Screen":
      return <Monitor className={`${baseClasses} text-blue-600`} />;
    case "Batch":
      return <Calendar className={`${baseClasses} text-green-600`} />;
    case "Event":
      return <Zap className={`${baseClasses} text-purple-600`} />;
    default:
      return <Workflow className={`${baseClasses} text-muted-foreground`} />;
  }
}

function getTypeColor(type: string) {
  switch (type) {
    case 'Screen': return 'bg-blue-50 text-blue-700';
    case 'Batch': return 'bg-green-50 text-green-700';
    case 'Event': return 'bg-purple-50 text-purple-700';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getFlowDescription(name: string) {
  if (name.includes("Monthly Pilot Time")) return "Calculate monthly guarantees and credits for all pilots";
  if (name.includes("Yearly Pilot Records")) return "Generate annual pilot records and summaries";
  if (name.includes("New Hire & Longevity")) return "Process new hire onboarding and longevity adjustments";
  if (name.includes("Reserve Guarantee")) return "Apply ULC and reserve guarantee adjustments";
  if (name.includes("Vacation & Sick")) return "Process vacation and sick leave calculations";
  return "";
}

export default function ProcessFlows({ capabilityId, subCapability, onProcessFlowClick, onEntityClick }: ProcessFlowsProps) {
  const [viewMode, setViewMode] = useState<"features" | "visual">("features");
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const [entityFilter, setEntityFilter] = useState<string[]>([]);
  const [triggerFilter, setTriggerFilter] = useState<string[]>([]);
  const [outcomeFilter, setOutcomeFilter] = useState<string[]>([]);
  const [isEntityModalOpen, setIsEntityModalOpen] = useState(false);
  const [isTriggerModalOpen, setIsTriggerModalOpen] = useState(false);
  const [isOutcomeModalOpen, setIsOutcomeModalOpen] = useState(false);
  
  // Entity options for the domain
  const domainEntities = [
    "Crew", "Pilot", "Payroll", "Scheduling", "Aircraft", "Route", 
    "Base", "Bid", "Rotation", "Leave", "Training", "Certification",
    "Flight", "Maintenance", "Safety", "Operations", "Human Resources",
    "Finance", "Regulatory", "Quality Assurance"
  ];

  // Trigger options
  const triggerTypes = [
    "User Action", "Time-based", "Data Change", "System Event", 
    "Manual Process", "Automated Process", "External System",
    "Business Rule", "Exception", "Scheduled", "On-demand"
  ];

  // Outcome options
  const outcomeTypes = [
    "Data Update", "Report Generation", "Notification", "Calculation",
    "Validation", "Approval", "Rejection", "Transfer", "Archive",
    "Alert", "Integration", "Backup"
  ];
  
  const { data: capability } = useQuery<Capability>({
    queryKey: ["/api/capabilities", capabilityId],
  });

  const { data: processFlows, isLoading } = useQuery<ProcessFlow[]>({
    queryKey: ["/api/process-flows"],
    select: (data) => {
      let filtered = data.filter(flow => flow.capabilityId === capabilityId);
      
      // Apply search filter
      if (searchTerm) {
        filtered = filtered.filter(flow => 
          flow.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          getFlowDescription(flow.name).toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      
      // Apply type filter
      if (typeFilter.length > 0) {
        filtered = filtered.filter(flow => typeFilter.includes(flow.type));
      }
      
      // Apply entity filter (mock implementation)
      if (entityFilter.length > 0) {
        filtered = filtered.filter(flow => {
          // Mock entity association based on flow name keywords
          const flowName = flow.name.toLowerCase();
          return entityFilter.some(entity => {
            const entityLower = entity.toLowerCase();
            if (entityLower === "pilot" && (flowName.includes("pilot") || flowName.includes("crew"))) return true;
            if (entityLower === "payroll" && flowName.includes("payroll")) return true;
            if (entityLower === "scheduling" && (flowName.includes("schedule") || flowName.includes("rotation"))) return true;
            if (entityLower === "crew" && flowName.includes("crew")) return true;
            return false;
          });
        });
      }

      // Apply trigger filter (mock implementation)
      if (triggerFilter.length > 0) {
        filtered = filtered.filter(flow => {
          const flowName = flow.name.toLowerCase();
          return triggerFilter.some(trigger => {
            const triggerLower = trigger.toLowerCase();
            if (triggerLower.includes("time") && flowName.includes("monthly")) return true;
            if (triggerLower.includes("user") && flowName.includes("manual")) return true;
            if (triggerLower.includes("automated") && flow.type === "Batch") return true;
            if (triggerLower.includes("system") && flow.type === "Screen") return true;
            return false;
          });
        });
      }

      // Apply outcome filter (mock implementation)
      if (outcomeFilter.length > 0) {
        filtered = filtered.filter(flow => {
          const flowName = flow.name.toLowerCase();
          return outcomeFilter.some(outcome => {
            const outcomeLower = outcome.toLowerCase();
            if (outcomeLower.includes("calculation") && flowName.includes("calculate")) return true;
            if (outcomeLower.includes("report") && flowName.includes("report")) return true;
            if (outcomeLower.includes("data") && flowName.includes("data")) return true;
            if (outcomeLower.includes("validation") && flowName.includes("validation")) return true;
            return false;
          });
        });
      }
      
      return filtered;
    },
  });

  const entityNames = [
    "Pilot Record", "Bid Period Config", "Guarantee Rules", "Rotation Schedule", 
    "Vacation Bank", "Status Code Map", "Longevity Table", "ULC Group Rules",
    "Pay Statement", "Time Entry", "Credit Rules"
  ];

  const handleTypeFilter = (type: string) => {
    setTypeFilter(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleEntityFilter = (entity: string) => {
    setEntityFilter(prev => 
      prev.includes(entity) 
        ? prev.filter(e => e !== entity)
        : [...prev, entity]
    );
  };

  const handleTriggerFilter = (trigger: string) => {
    setTriggerFilter(prev => 
      prev.includes(trigger) 
        ? prev.filter(t => t !== trigger)
        : [...prev, trigger]
    );
  };

  const handleOutcomeFilter = (outcome: string) => {
    setOutcomeFilter(prev => 
      prev.includes(outcome) 
        ? prev.filter(o => o !== outcome)
        : [...prev, outcome]
    );
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setTypeFilter([]);
    setEntityFilter([]);
    setTriggerFilter([]);
    setOutcomeFilter([]);
  };

  if (isLoading) {
    return (
      <section className="mb-12">
        <div className="h-8 bg-muted rounded mb-2 w-1/3"></div>
        <div className="h-4 bg-muted rounded mb-8 w-2/3"></div>
        <div className="h-6 bg-muted rounded mb-6 w-1/4"></div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-card p-6 rounded-lg animate-pulse">
              <div className="h-5 bg-muted rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="mb-12">
      <div className="flex items-start justify-between mb-2">
        <h2 className="text-xl font-medium text-foreground">{subCapability || capability?.name}</h2>
        <span className="text-xs text-gray-400 font-mono">{capabilityId}</span>
      </div>
      <p className="text-muted-foreground mb-8 leading-relaxed">
        Prepares monthly guarantee and credit calculations for all pilots, including reserve/ULC/new-hire rules, rotations, leave adjustments, and final pay validations.
      </p>

      <h3 className="text-base font-medium text-foreground mb-4">Process Flows</h3>
      
      {/* Search Bar */}
      <div className="relative mb-4">
        <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by name or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-3 py-1.5 text-xs border border-border rounded bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary transition-colors"
          data-testid="search-process-flows"
        />
      </div>

      {/* Filter Bars */}
      <div className="flex flex-wrap gap-4 mb-6">
        {/* Type Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Type:</span>
          {["Screen", "Batch"].map(type => (
            <button
              key={type}
              onClick={() => handleTypeFilter(type)}
              className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                typeFilter.includes(type)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border hover:border-primary"
              }`}
              data-testid={`filter-type-${type.toLowerCase()}`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Entity Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Entity:</span>
          <button
            onClick={() => setIsEntityModalOpen(true)}
            className={`flex items-center space-x-1.5 px-3 py-1 text-xs rounded-full border transition-colors ${
              entityFilter.length > 0
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:border-primary"
            }`}
            data-testid="open-entity-filter"
          >
            <Filter className="w-3 h-3" />
            <span>
              {entityFilter.length > 0 
                ? `${entityFilter.length} selected` 
                : "Select entities"
              }
            </span>
          </button>
        </div>

        {/* Trigger Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Trigger:</span>
          <button
            onClick={() => setIsTriggerModalOpen(true)}
            className={`flex items-center space-x-1.5 px-3 py-1 text-xs rounded-full border transition-colors ${
              triggerFilter.length > 0
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:border-primary"
            }`}
            data-testid="open-trigger-filter"
          >
            <Filter className="w-3 h-3" />
            <span>
              {triggerFilter.length > 0 
                ? `${triggerFilter.length} selected` 
                : "Select triggers"
              }
            </span>
          </button>
        </div>

        {/* Outcome Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Outcome:</span>
          <button
            onClick={() => setIsOutcomeModalOpen(true)}
            className={`flex items-center space-x-1.5 px-3 py-1 text-xs rounded-full border transition-colors ${
              outcomeFilter.length > 0
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:border-primary"
            }`}
            data-testid="open-outcome-filter"
          >
            <Filter className="w-3 h-3" />
            <span>
              {outcomeFilter.length > 0 
                ? `${outcomeFilter.length} selected` 
                : "Select outcomes"
              }
            </span>
          </button>
        </div>

        {/* Clear Filters */}
        {(searchTerm || typeFilter.length > 0 || entityFilter.length > 0 || triggerFilter.length > 0 || outcomeFilter.length > 0) && (
          <button
            onClick={clearAllFilters}
            className="flex items-center space-x-1 px-3 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors border border-border rounded-full hover:border-primary"
            data-testid="clear-filters"
          >
            <X className="w-3 h-3" />
            <span>Clear All</span>
          </button>
        )}
      </div>
      
      <div className="space-y-3">
        {processFlows?.slice(0, 20).map((flow) => {
          const description = getFlowDescription(flow.name);
          const featureCount = flow.features?.length || 0;
          return (
            <div 
              key={flow.id}
              className="bg-card p-4 rounded-lg cursor-pointer hover:bg-muted/20 hover:shadow-md transition-all duration-200 shadow-sm border border-border/50 relative"
              onClick={() => onProcessFlowClick(flow.id)}
              data-testid={`card-process-flow-${flow.id}`}
            >
              <div className="absolute top-2 right-2">
                <span className="text-[10px] text-gray-400 font-mono leading-none">{flow.id}</span>
              </div>
              <div className="flex items-center justify-between pr-4 pt-3">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 flex items-center justify-center">
                    <ProcessFlowIcon type={flow.type} />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-foreground">{flow.name}</span>
                      {featureCount > 0 && (
                        <span className="text-xs text-muted-foreground">({featureCount})</span>
                      )}
                    </div>
                    {description && (
                      <div className="text-xs text-muted-foreground mt-1">{description}</div>
                    )}
                  </div>
                </div>
                <div className={`text-xs font-medium px-2 py-1 rounded ${getTypeColor(flow.type)}`}>
                  {flow.type}
                </div>
              </div>
            </div>
          );
        })}
        {(processFlows?.length || 0) > 20 && (
          <button className="text-sm text-muted-foreground hover:text-foreground transition-colors p-2">
            more... ({(processFlows?.length || 0) - 20} additional flows)
          </button>
        )}
      </div>

      <EntityFooter entities={entityNames} onEntityClick={onEntityClick} />

      {/* Entity Filter Modal */}
      {isEntityModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setIsEntityModalOpen(false)}>
          <div className="bg-white rounded-lg p-6 max-w-md w-full m-4 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Filter by Entity</h3>
              <button
                onClick={() => setIsEntityModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                data-testid="close-entity-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-2 mb-6">
              {domainEntities.map(entity => (
                <label
                  key={entity}
                  className="flex items-center space-x-3 p-2 rounded hover:bg-gray-50 transition-colors cursor-pointer"
                  data-testid={`entity-checkbox-${entity.toLowerCase()}`}
                >
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={entityFilter.includes(entity)}
                      onChange={() => handleEntityFilter(entity)}
                      className="sr-only"
                    />
                    <div className={`w-4 h-4 border rounded flex items-center justify-center transition-colors ${
                      entityFilter.includes(entity)
                        ? "bg-primary border-primary text-white"
                        : "border-gray-300 bg-white"
                    }`}>
                      {entityFilter.includes(entity) && (
                        <Check className="w-3 h-3" />
                      )}
                    </div>
                  </div>
                  <span className="text-sm text-gray-900">{entity}</span>
                </label>
              ))}
            </div>
            
            <div className="flex items-center justify-between">
              <button
                onClick={() => setEntityFilter([])}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                data-testid="clear-entity-selection"
              >
                Clear All
              </button>
              <button
                onClick={() => setIsEntityModalOpen(false)}
                className="px-4 py-2 bg-primary text-white rounded text-sm hover:bg-primary/90 transition-colors"
                data-testid="apply-entity-filter"
              >
                Apply ({entityFilter.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trigger Filter Modal */}
      {isTriggerModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setIsTriggerModalOpen(false)}>
          <div className="bg-white rounded-lg p-6 max-w-md w-full m-4 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Filter by Trigger</h3>
              <button
                onClick={() => setIsTriggerModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                data-testid="close-trigger-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-2 mb-6">
              {triggerTypes.map(trigger => (
                <label
                  key={trigger}
                  className="flex items-center space-x-3 p-2 rounded hover:bg-gray-50 transition-colors cursor-pointer"
                  data-testid={`trigger-checkbox-${trigger.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={triggerFilter.includes(trigger)}
                      onChange={() => handleTriggerFilter(trigger)}
                      className="sr-only"
                    />
                    <div className={`w-4 h-4 border rounded flex items-center justify-center transition-colors ${
                      triggerFilter.includes(trigger)
                        ? "bg-primary border-primary text-white"
                        : "border-gray-300 bg-white"
                    }`}>
                      {triggerFilter.includes(trigger) && (
                        <Check className="w-3 h-3" />
                      )}
                    </div>
                  </div>
                  <span className="text-sm text-gray-900">{trigger}</span>
                </label>
              ))}
            </div>
            
            <div className="flex items-center justify-between">
              <button
                onClick={() => setTriggerFilter([])}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                data-testid="clear-trigger-selection"
              >
                Clear All
              </button>
              <button
                onClick={() => setIsTriggerModalOpen(false)}
                className="px-4 py-2 bg-primary text-white rounded text-sm hover:bg-primary/90 transition-colors"
                data-testid="apply-trigger-filter"
              >
                Apply ({triggerFilter.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Outcome Filter Modal */}
      {isOutcomeModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setIsOutcomeModalOpen(false)}>
          <div className="bg-white rounded-lg p-6 max-w-md w-full m-4 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Filter by Outcome</h3>
              <button
                onClick={() => setIsOutcomeModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                data-testid="close-outcome-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-2 mb-6">
              {outcomeTypes.map(outcome => (
                <label
                  key={outcome}
                  className="flex items-center space-x-3 p-2 rounded hover:bg-gray-50 transition-colors cursor-pointer"
                  data-testid={`outcome-checkbox-${outcome.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={outcomeFilter.includes(outcome)}
                      onChange={() => handleOutcomeFilter(outcome)}
                      className="sr-only"
                    />
                    <div className={`w-4 h-4 border rounded flex items-center justify-center transition-colors ${
                      outcomeFilter.includes(outcome)
                        ? "bg-primary border-primary text-white"
                        : "border-gray-300 bg-white"
                    }`}>
                      {outcomeFilter.includes(outcome) && (
                        <Check className="w-3 h-3" />
                      )}
                    </div>
                  </div>
                  <span className="text-sm text-gray-900">{outcome}</span>
                </label>
              ))}
            </div>
            
            <div className="flex items-center justify-between">
              <button
                onClick={() => setOutcomeFilter([])}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                data-testid="clear-outcome-selection"
              >
                Clear All
              </button>
              <button
                onClick={() => setIsOutcomeModalOpen(false)}
                className="px-4 py-2 bg-primary text-white rounded text-sm hover:bg-primary/90 transition-colors"
                data-testid="apply-outcome-filter"
              >
                Apply ({outcomeFilter.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
