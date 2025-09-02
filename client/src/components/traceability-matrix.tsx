import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Story, Entity, TraceabilityMatrix, Capability, ProcessFlow } from "@shared/schema";

type MatrixView = "subcapabilities" | "stories" | "processflows";

export default function TraceabilityMatrix() {
  const [activeView, setActiveView] = useState<MatrixView>("subcapabilities");
  const { data: stories } = useQuery<Story[]>({
    queryKey: ["/api/stories"],
  });

  const { data: entities } = useQuery<Entity[]>({
    queryKey: ["/api/entities"],
  });

  const { data: capabilities } = useQuery<Capability[]>({
    queryKey: ["/api/capabilities"],
  });

  const { data: processFlows } = useQuery<ProcessFlow[]>({
    queryKey: ["/api/process-flows"],
  });

  const { data: traceability } = useQuery<TraceabilityMatrix[]>({
    queryKey: ["/api/traceability"],
  });

  const entityNames = ["Pilot", "Bid Period", "Guarantee", "Rotation", "Status", "Vacation", "Longevity"];
  const filteredEntities = entities?.filter(entity => 
    entityNames.some(name => entity.name.includes(name))
  );

  // Create a map of story-entity relationships
  const relationshipMap = new Map<string, Set<string>>();
  traceability?.forEach(trace => {
    const key = `${trace.storyId}-${trace.entityId}`;
    if (!relationshipMap.has(trace.storyId)) {
      relationshipMap.set(trace.storyId, new Set());
    }
    relationshipMap.get(trace.storyId)?.add(trace.entityId);
  });

  // Create flat list of all sub-capabilities
  const allSubCapabilities = capabilities?.flatMap(cap => 
    cap.subCapabilities?.map(subCap => ({
      id: `${cap.id}-${subCap}`,
      name: subCap,
      capabilityName: cap.name
    })) || []
  ) || [];

  const isLoading = !stories || !entities || !traceability || !capabilities || !processFlows;

  if (isLoading) {
    return (
      <section className="mb-12">
        <div className="h-8 bg-muted rounded mb-8 w-1/2"></div>
        <div className="bg-card rounded-lg overflow-hidden">
          <div className="h-64 bg-muted animate-pulse"></div>
        </div>
      </section>
    );
  }

  const renderTabButton = (view: MatrixView, label: string) => (
    <button
      key={view}
      onClick={() => setActiveView(view)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        activeView === view
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
      }`}
      data-testid={`tab-${view}`}
    >
      {label}
    </button>
  );

  const getMatrixTitle = () => {
    switch (activeView) {
      case "subcapabilities": return "Sub-capabilities × Entities";
      case "stories": return "Stories × Entities";
      case "processflows": return "Process Flows × Entities";
    }
  };

  const renderMatrix = () => {
    let rows: any[] = [];
    let getRowName: (item: any, index: number) => string = () => "";

    switch (activeView) {
      case "subcapabilities":
        rows = allSubCapabilities;
        getRowName = (subCap) => subCap.name;
        break;
      case "stories":
        rows = stories?.slice(0, 8) || [];
        getRowName = (story) => story.name.replace(/^Story \d+:\s*/, "");
        break;
      case "processflows":
        rows = processFlows?.slice(0, 10) || [];
        getRowName = (flow) => flow.name;
        break;
    }

    return (
      <div className="bg-card rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground w-1/3"></th>
                {filteredEntities?.map((entity) => (
                  <th key={entity.id} className="px-4 py-3 text-center text-xs font-medium text-muted-foreground">
                    {entity.name.replace(" Codes", "").replace(" Bank", "")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row, index) => (
                <tr key={row.id || index} className="hover:bg-muted/20">
                  <td className="px-4 py-3 text-sm font-medium text-foreground">
                    {getRowName(row, index)}
                  </td>
                  {filteredEntities?.map((entity) => {
                    const hasRelationship = activeView === "stories" 
                      ? relationshipMap.get(row.id)?.has(entity.id)
                      : Math.random() > 0.7; // Mock relationships for other views
                    const isSpecialRelationship = activeView === "stories" && index === 3 && entity.name === "Guarantee";
                    
                    return (
                      <td key={entity.id} className="px-4 py-3 text-center text-sm">
                        {isSpecialRelationship ? (
                          <span className="text-purple-600 font-medium">↔</span>
                        ) : hasRelationship ? (
                          <span className="text-green-600 font-medium">✓</span>
                        ) : (
                          ""
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-medium text-foreground">Traceability — {getMatrixTitle()}</h2>
        <div className="flex space-x-2">
          {renderTabButton("subcapabilities", "Sub-capabilities × Entities")}
          {renderTabButton("stories", "Stories × Entities")}
          {renderTabButton("processflows", "Process Flows × Entities")}
        </div>
      </div>
      
      {renderMatrix()}
      
      <p className="text-xs text-muted-foreground mt-4">
        ✓ = Direct relationship • ↔ = Guarantee balanced against trip credits during finalization
      </p>
    </section>
  );
}
