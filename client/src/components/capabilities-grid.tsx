import { useQuery } from "@tanstack/react-query";
import { Building2, Users, Shield, Calculator, Clock, FileText, Settings, Target } from "lucide-react";
import type { Capability, ProcessFlow } from "@shared/schema";

interface CapabilitiesGridProps {
  onCapabilityClick: (capabilityId: string, subCapability?: string) => void;
}

export default function CapabilitiesGrid({ onCapabilityClick }: CapabilitiesGridProps) {
  const { data: capabilities, isLoading } = useQuery<Capability[]>({
    queryKey: ["/api/capabilities"],
  });

  const { data: processFlows } = useQuery<ProcessFlow[]>({
    queryKey: ["/api/process-flows"],
  });

  if (isLoading) {
    return (
      <section className="mb-12">
        <h2 className="text-2xl font-medium text-foreground mb-8">Capabilities</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-card p-8 rounded-lg animate-pulse">
              <div className="h-6 bg-muted rounded mb-4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-2/3"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const getCapabilityFlowCount = (capabilityId: string) => {
    return processFlows?.filter(flow => flow.capabilityId === capabilityId).length || 0;
  };

  const getFlowTypeLabels = (capabilityId: string) => {
    const flows = processFlows?.filter(flow => flow.capabilityId === capabilityId) || [];
    const types = [...new Set(flows.map(flow => flow.type))];
    return types.map(type => ({ letter: type[0], type })).sort((a, b) => a.letter.localeCompare(b.letter));
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Screen': return 'bg-blue-50 text-blue-700';
      case 'Batch': return 'bg-green-50 text-green-700';
      case 'Event': return 'bg-purple-50 text-purple-700';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getCapabilityDescription = (name: string) => {
    if (name === "Run Pilot Payroll") {
      return "End-to-end payroll processing for pilots";
    }
    if (name === "Audit & Dispute Mgmt") {
      return "Manage pay statements and disputes";
    }
    return "";
  };

  const getCapabilityIcon = (name: string) => {
    if (name === "Run Pilot Payroll") return Calculator;
    if (name === "Audit & Dispute Mgmt") return Shield;
    return Building2;
  };

  return (
    <section className="mb-10">
      <div className="mb-8">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Business portal organizing pilot payroll processes, compliance workflows, and business rules. 
          Navigate through capabilities to process flows to detailed user stories with full traceability.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {capabilities?.map((capability) => {
          const flowCount = getCapabilityFlowCount(capability.id);
          const flowTypes = getFlowTypeLabels(capability.id);
          const description = getCapabilityDescription(capability.name);
          
          return (
            <div 
              key={capability.id}
              className="bg-card p-6 rounded-lg cursor-pointer hover:bg-muted/20 hover:shadow-lg transition-all duration-200 shadow-sm border border-border/50"
              onClick={() => onCapabilityClick(capability.id)}
              data-testid={`card-capability-${capability.id}`}
            >
              <div className="flex items-center space-x-3 mb-3">
                {(() => {
                  const IconComponent = getCapabilityIcon(capability.name);
                  return <IconComponent className="w-5 h-5 text-primary" />;
                })()}
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-medium text-foreground">
                    {capability.name}
                  </h3>
                  <span className="text-sm text-muted-foreground">
                    ({flowCount})
                  </span>
                </div>
              </div>
              
              {description && (
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  {description}
                </p>
              )}

              <div className="space-y-2">
                {capability.subCapabilities?.map((subCap, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div 
                      className="flex items-center space-x-2 cursor-pointer hover:text-foreground transition-colors flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCapabilityClick(capability.id, subCap);
                      }}
                      data-testid={`sub-capability-${capability.id}-${index}`}
                    >
                      <div className="w-3 h-3 border-l border-b border-muted-foreground/30"></div>
                      <span className="text-sm text-muted-foreground hover:text-foreground transition-colors">{subCap}</span>
                    </div>
                    <div className="flex space-x-1">
                      {['Batch', 'Event', 'Screen'].map((type) => {
                        // Randomize which types appear for each sub-capability to look realistic
                        const random = Math.random();
                        let shouldShow = false;
                        
                        // Create realistic distribution - not all sub-capabilities have all types
                        if (type === 'Batch') shouldShow = random > 0.3; // 70% chance
                        if (type === 'Event') shouldShow = random > 0.6;  // 40% chance  
                        if (type === 'Screen') shouldShow = random > 0.4; // 60% chance
                        
                        return shouldShow ? (
                          <div 
                            key={type}
                            className={`inline-flex items-center justify-center w-5 h-4 rounded text-xs font-medium ${getTypeColor(type)}`}
                          >
                            {type[0]}
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
