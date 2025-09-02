import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ChevronRight, ChevronDown, PanelLeftClose, PanelLeftOpen, Database, FileText, Route } from "lucide-react";
import type { Capability } from "@shared/schema";

interface CapabilityNode {
  id: string;
  name: string;
  description: string | null;
  symbol: string;
  subCapabilities: Array<{name: string; processFlowCount: number}>;
}

interface CapabilityHierarchyPanelProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  selectedCapability?: string;
  onCapabilitySelect?: (capabilityId: string) => void;
  onSubCapabilityClick?: (capabilityId: string, subCapabilityName: string) => void;
}

export default function CapabilityHierarchyPanel({ 
  isCollapsed, 
  onToggleCollapse, 
  selectedCapability,
  onCapabilitySelect,
  onSubCapabilityClick 
}: CapabilityHierarchyPanelProps) {
  const [, setLocation] = useLocation();
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    capabilities: true,
    entities: false,
    rules: false,
    journeys: false
  });

  const { data: capabilities } = useQuery<Capability[]>({
    queryKey: ["/api/capabilities"],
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
    subCapabilities: (cap.subCapabilities || []).map(subCap => ({
      name: subCap,
      processFlowCount: Math.floor(Math.random() * 5) + 1 // Mock process flow count for now
    }))
  })) || [];

  const toggleExpanded = (nodeId: string) => {
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  const handleCapabilitySelect = (capabilityId: string) => {
    if (onCapabilitySelect) {
      onCapabilitySelect(capabilityId);
    } else {
      // Default behavior - navigate to landing page with capability selected
      setLocation(`/?capability=${capabilityId}`);
    }
  };

  const handleSubCapabilityClick = (capabilityId: string, subCapabilityName: string) => {
    if (onSubCapabilityClick) {
      onSubCapabilityClick(capabilityId, subCapabilityName);
    } else {
      // Default behavior - navigate to portal with capability and sub-capability context
      setLocation(`/portal?capability=${capabilityId}&subCapability=${encodeURIComponent(subCapabilityName)}`);
    }
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  const handleEntitiesClick = () => {
    setLocation('/portal?view=entities');
  };

  const handleRulesClick = () => {
    // Navigate to rules catalog view
    setLocation('/portal?view=rules');
  };

  const handleJourneysClick = () => {
    // Navigate to journeys view
    setLocation('/portal?view=journeys');
  };

  if (!capabilities || capabilities.length === 0) {
    return null; // Don't render until data loads
  }

  return (
    <div className={`bg-card border-r border-border transition-all duration-300 ${
      isCollapsed ? "w-12" : "w-80"
    }`}>
      {/* Panel Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        {!isCollapsed && (
          <h2 className="text-sm font-medium text-foreground">Navigation</h2>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1 hover:bg-muted rounded transition-colors"
          data-testid="toggle-left-panel"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="w-4 h-4 text-muted-foreground" />
          ) : (
            <PanelLeftClose className="w-4 h-4 text-muted-foreground" />
          )}
        </button>
      </div>

      {/* Navigation Tree */}
      {!isCollapsed && (
        <div className="p-4 overflow-y-auto h-full">
          <div className="space-y-3">
            
            {/* Capabilities Section */}
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleSection('capabilities')}
                  className="flex items-center space-x-1 text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="expand-capabilities"
                >
                  {expandedSections.capabilities ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                </button>
                <h3 className="text-sm font-medium text-foreground">Capabilities</h3>
              </div>
              
              {expandedSections.capabilities && (
                <div className="ml-4 space-y-2">
                  {capabilityHierarchy.map((capability) => (
                    <div key={capability.id} className="space-y-1">
                      {/* Capability under Capabilities section */}
                      <div className="flex items-center space-x-2 group">
                        <button
                          onClick={() => toggleExpanded(capability.id)}
                          className="flex items-center space-x-1 text-muted-foreground hover:text-foreground transition-colors"
                          data-testid={`expand-${capability.id}`}
                        >
                          {expandedNodes[capability.id] ? (
                            <ChevronDown className="w-3 h-3" />
                          ) : (
                            <ChevronRight className="w-3 h-3" />
                          )}
                        </button>
                        <button
                          onClick={() => handleCapabilitySelect(capability.id)}
                          className={`text-left text-sm font-medium transition-colors px-2 py-1 rounded ${
                            selectedCapability === capability.id
                              ? "bg-primary/10 text-primary"
                              : "text-foreground hover:text-primary"
                          }`}
                          data-testid={`capability-${capability.id}`}
                        >
                          {capability.name}
                        </button>
                      </div>

                      {/* Sub-capabilities */}
                      {expandedNodes[capability.id] && (
                        <div className="ml-4 space-y-1">
                          {capability.subCapabilities.map((subCap) => (
                            <button
                              key={subCap.name}
                              onClick={() => handleSubCapabilityClick(capability.id, subCap.name)}
                              className="text-xs text-muted-foreground pl-3 border-l border-border hover:text-foreground transition-colors text-left w-full"
                              data-testid={`subcap-tree-${subCap.name.replace(/\s+/g, '-').toLowerCase()}`}
                            >
                              ├── {subCap.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Entities Section */}
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleSection('entities')}
                  className="flex items-center space-x-1 text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="expand-entities"
                >
                  {expandedSections.entities ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                </button>
                <h3 className="text-sm font-medium text-foreground">Entities</h3>
              </div>
              
              {expandedSections.entities && (
                <div className="ml-4 space-y-1">
                  <button
                    onClick={handleEntitiesClick}
                    className="flex items-center space-x-2 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded w-full text-left"
                    data-testid="button-entities-list"
                  >
                    <Database className="w-3 h-3" />
                    <span>View All Entities</span>
                  </button>
                </div>
              )}
            </div>

            {/* Rules Catalog Section */}
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleSection('rules')}
                  className="flex items-center space-x-1 text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="expand-rules"
                >
                  {expandedSections.rules ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                </button>
                <h3 className="text-sm font-medium text-foreground">Rules Catalog</h3>
              </div>
              
              {expandedSections.rules && (
                <div className="ml-4 space-y-1">
                  <button
                    onClick={handleRulesClick}
                    className="flex items-center space-x-2 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded w-full text-left"
                    data-testid="button-rules-catalog"
                  >
                    <FileText className="w-3 h-3" />
                    <span>View Rules Catalog</span>
                  </button>
                </div>
              )}
            </div>

            {/* Journeys Section */}
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleSection('journeys')}
                  className="flex items-center space-x-1 text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="expand-journeys"
                >
                  {expandedSections.journeys ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                </button>
                <h3 className="text-sm font-medium text-foreground">Journeys</h3>
              </div>
              
              {expandedSections.journeys && (
                <div className="ml-4 space-y-1">
                  <button
                    onClick={handleJourneysClick}
                    className="flex items-center space-x-2 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded w-full text-left"
                    data-testid="button-journeys"
                  >
                    <Route className="w-3 h-3" />
                    <span>View Journeys</span>
                  </button>
                </div>
              )}
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}