import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { List, Network, FileText, Book, Database, Workflow } from "lucide-react";
import EntityFooter from "@/components/entity-footer";
import PDDViewer from "@/components/brd-viewer";
import { queryClient } from "@/lib/queryClient";
import type { Story, ProcessFlow } from "@shared/schema";
import mermaid from "mermaid";

interface StoriesProps {
  processFlowId: string;
  onStoryClick: (storyId: string) => void;
}

export default function Stories({ processFlowId, onStoryClick }: StoriesProps) {
  const [viewMode, setViewMode] = useState<"features" | "visual" | "rules" | "brd" | "entities" | "swimlane">("features");
  const [swimlaneTab, setSwimlaneTab] = useState<"swimlane" | "state">("swimlane");
  const mermaidRef = useRef<HTMLDivElement>(null);
  
  // Clear story cache to ensure fresh IDs after server restart
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["/api/stories"] });
  }, []);

  // Initialize mermaid when state tab is active
  useEffect(() => {
    if (viewMode === "swimlane" && swimlaneTab === "state" && mermaidRef.current) {
      mermaid.initialize({ startOnLoad: true, theme: 'neutral' });
      
      const diagramDefinition = `stateDiagram-v2
    [*] --> Scheduled
    Scheduled --> ReserveCalculated : Calculate pro-rata guarantees
    ReserveCalculated --> Adjusted : Apply daily status code adjustments
    Adjusted --> LeaveAccounted : Process vacation and leave days
    LeaveAccounted --> Transitioned : Handle schedule transitions & spillover trips
    Transitioned --> NewHireApplied : Apply new hire pay rules
    NewHireApplied --> CompositeProcessed : Process composite reserve status
    CompositeProcessed --> Finalized
    Finalized --> [*]`;

      mermaid.render('state-diagram-svg', diagramDefinition).then(({svg}) => {
        if (mermaidRef.current) {
          mermaidRef.current.innerHTML = svg;
        }
      }).catch(error => {
        console.error('Mermaid rendering error:', error);
        if (mermaidRef.current) {
          mermaidRef.current.innerHTML = '<p class="text-center text-muted-foreground">Unable to render state diagram</p>';
        }
      });
    }
  }, [viewMode, swimlaneTab]);
  
  const { data: processFlow } = useQuery<ProcessFlow>({
    queryKey: ["/api/process-flows", processFlowId],
  });

  const { data: stories, isLoading } = useQuery<Story[]>({
    queryKey: ["/api/stories"],
    select: (data) => data.filter(story => story.processFlowId === processFlowId),
  });

  const entityNames = [
    "Pilot", "Bid Period", "Guarantee", "Rotation", 
    "Vacation Bank", "Status Codes", "Longevity"
  ];

  // Group stories by feature
  const storiesByFeature = stories?.reduce((acc, story) => {
    const feature = story.featureId || "Ungrouped";
    if (!acc[feature]) {
      acc[feature] = [];
    }
    acc[feature].push(story);
    return acc;
  }, {} as Record<string, Story[]>);



  if (isLoading) {
    return (
      <section className="mb-12">
        <div className="h-8 bg-muted rounded mb-8 w-2/3"></div>
        <div className="space-y-8">
          {[...Array(4)].map((_, i) => (
            <div key={i}>
              <div className="h-6 bg-muted rounded mb-4 w-1/4"></div>
              <div className="space-y-4">
                {[...Array(2)].map((_, j) => (
                  <div key={j} className="bg-card p-6 rounded-lg animate-pulse">
                    <div className="h-5 bg-muted rounded mb-2 w-3/4"></div>
                    <div className="h-4 bg-muted rounded w-full"></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="mb-12">
        <h2 className="text-xl font-medium text-foreground mb-8">{processFlow?.name}</h2>

        <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-medium text-foreground">Functionalities</h3>
        <div className="flex items-center space-x-2 px-3 py-1.5 bg-muted/50 rounded-lg">
          <button 
            onClick={() => setViewMode("features")}
            className={`flex items-center space-x-1 text-sm px-2 py-1 rounded transition-colors ${
              viewMode === "features" 
                ? "font-medium text-foreground bg-background shadow-sm" 
                : "font-normal text-muted-foreground hover:text-foreground"
            }`}
            data-testid="button-features-view"
          >
            <List className="w-4 h-4" />
            <span>Functionality Viewer</span>
          </button>
          <button 
            onClick={() => setViewMode("visual")}
            className={`flex items-center space-x-1 text-sm px-2 py-1 rounded transition-colors ${
              viewMode === "visual" 
                ? "font-medium text-foreground bg-background shadow-sm" 
                : "font-normal text-muted-foreground hover:text-foreground"
              }`}
            data-testid="button-visual-view"
          >
            <Network className="w-4 h-4" />
            <span>Journey Viewer</span>
          </button>
          <button 
            onClick={() => setViewMode("rules")}
            className={`flex items-center space-x-1 text-sm px-2 py-1 rounded transition-colors ${
              viewMode === "rules" 
                ? "font-medium text-foreground bg-background shadow-sm" 
                : "font-normal text-muted-foreground hover:text-foreground"
              }`}
            data-testid="button-rules-view"
          >
            <FileText className="w-4 h-4" />
            <span>Rules Catalog</span>
          </button>
          <button 
            onClick={() => setViewMode("brd")}
            className={`flex items-center space-x-1 text-sm px-2 py-1 rounded transition-colors ${
              viewMode === "brd" 
                ? "font-medium text-foreground bg-background shadow-sm" 
                : "font-normal text-muted-foreground hover:text-foreground"
              }`}
            data-testid="button-brd-view"
          >
            <Book className="w-4 h-4" />
            <span>Process Design Document (PDD) Viewer</span>
          </button>
          <button 
            onClick={() => setViewMode("entities")}
            className={`flex items-center space-x-1 text-sm px-2 py-1 rounded transition-colors ${
              viewMode === "entities" 
                ? "font-medium text-foreground bg-background shadow-sm" 
                : "font-normal text-muted-foreground hover:text-foreground"
              }`}
            data-testid="button-entities-view"
          >
            <Database className="w-4 h-4" />
            <span>Entities</span>
          </button>
          <button 
            onClick={() => setViewMode("swimlane")}
            className={`flex items-center space-x-1 text-sm px-2 py-1 rounded transition-colors ${
              viewMode === "swimlane" 
                ? "font-medium text-foreground bg-background shadow-sm" 
                : "font-normal text-muted-foreground hover:text-foreground"
              }`}
            data-testid="button-swimlane-view"
          >
            <Workflow className="w-4 h-4" />
            <span>Swimlane View</span>
          </button>
        </div>
      </div>

      {viewMode === "visual" ? (
        <div className="bg-card p-8 rounded-lg border border-border">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Network className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h4 className="text-lg font-medium text-foreground mb-2">Journey Story Flow Viewer</h4>
              <p className="text-sm text-muted-foreground">
                Interactive diagram showing story relationships, dependencies, and data flows will appear here.
              </p>
            </div>
          </div>
        </div>
      ) : viewMode === "brd" ? (
        <PDDViewer />
      ) : viewMode === "entities" ? (
        <div className="bg-card p-8 rounded-lg border border-border">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Database className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h4 className="text-lg font-medium text-foreground mb-2">Entities Explorer</h4>
              <p className="text-sm text-muted-foreground">
                Data entities, relationships, and schema definitions will appear here.
              </p>
            </div>
          </div>
        </div>
      ) : viewMode === "swimlane" ? (
        <div className="bg-card p-6 rounded-lg border border-border">
          <h4 className="text-lg font-medium text-foreground mb-6">Process Flow for {processFlow?.name}</h4>
          
          {/* Tab Navigation */}
          <div className="flex items-center space-x-1 mb-6 bg-muted/50 rounded-lg p-1">
            <button 
              onClick={() => setSwimlaneTab("swimlane")}
              className={`flex items-center space-x-1 text-sm px-3 py-2 rounded transition-colors ${
                swimlaneTab === "swimlane" 
                  ? "font-medium text-foreground bg-background shadow-sm" 
                  : "font-normal text-muted-foreground hover:text-foreground"
              }`}
              data-testid="tab-swimlane"
            >
              <span>Swimlane</span>
            </button>
            <button 
              onClick={() => setSwimlaneTab("state")}
              className={`flex items-center space-x-1 text-sm px-3 py-2 rounded transition-colors ${
                swimlaneTab === "state" 
                  ? "font-medium text-foreground bg-background shadow-sm" 
                  : "font-normal text-muted-foreground hover:text-foreground"
              }`}
              data-testid="tab-state"
            >
              <span>State</span>
            </button>
          </div>

          {/* Tab Content */}
          {swimlaneTab === "swimlane" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-300">
                <thead>
                  <tr>
                    <th className="border border-gray-300 px-4 py-3 bg-gray-50 text-left font-medium text-gray-900 min-w-48">
                      Pilot
                    </th>
                    <th className="border border-gray-300 px-4 py-3 bg-gray-50 text-left font-medium text-gray-900 min-w-48">
                      Payroll System
                    </th>
                    <th className="border border-gray-300 px-4 py-3 bg-gray-50 text-left font-medium text-gray-900 min-w-48">
                      Compliance
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      Submit time<br />
                      (duty days,<br />
                      leave requests)
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      Initialize &<br />
                      calculate pro-rata<br />
                      reserve guarantee
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      Apply daily<br />
                      schedule decrements
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      Vacation/sick<br />
                      adjustments
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      Status code<br />
                      overrides applied
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      Validate rules<br />
                      against contract
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      Receive pay
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      Finalize payroll
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700 align-top">
                      Approve/flag
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex items-center justify-center p-8">
              <div 
                ref={mermaidRef}
                className="w-full max-w-4xl text-center"
                data-testid="mermaid-state-diagram"
              >
                <p className="text-muted-foreground">Loading state diagram...</p>
              </div>
            </div>
          )}
        </div>
      ) : viewMode === "rules" ? (
        <div className="bg-card p-6 rounded-lg border border-border">
          <h4 className="text-lg font-medium text-foreground mb-6">Rules Catalog for {processFlow?.name}</h4>
          <div className="space-y-6">
            {stories?.map((story, storyIndex) => (
              story.rules && story.rules.length > 0 && (
                <div key={story.id}>
                  {story.rules.map((rule, ruleIndex) => (
                    <div key={`${story.id}-${ruleIndex}`} className="border-l-3 border-blue-200 bg-blue-50/20 pl-6 py-3 rounded-r-lg mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span className="text-sm font-medium text-blue-900">{rule}</span>
                        </div>
                        <span className="text-xs text-muted-foreground bg-blue-100 px-2 py-0.5 rounded-full">Calculation</span>
                      </div>
                      <div className="text-xs text-gray-200 font-mono mb-2 ml-4">
                        {`r${(storyIndex + 1)}-${(ruleIndex + 1)}-${story.id.slice(0, 8)}-${Date.now().toString().slice(-8)}`}
                      </div>
                      <div className="text-xs text-muted-foreground ml-4">
                        Applied In: {processFlow?.name} → 
                        <button 
                          onClick={() => onStoryClick(story.id)}
                          className="text-foreground hover:underline font-medium ml-1"
                          data-testid={`story-link-${story.id}`}
                        >
                          {story.name.replace(/^Story (\d+):/, 'Functionality $1:')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ))}
            {(!stories || stories.every(story => !story.rules || story.rules.length === 0)) && (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h4 className="text-lg font-medium text-foreground mb-2">No Rules Defined</h4>
                <p className="text-sm text-muted-foreground">
                  No business rules have been defined for stories in this process flow yet.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
        {Object.entries(storiesByFeature || {}).map(([feature, featureStories]) => {
          // Get all entities used in this feature
          const featureEntities = Array.from(new Set(featureStories.flatMap(story => story.entities || [])));
          
          return (
            <div key={feature}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-medium text-foreground">{feature}</h3>
              </div>
              <div className="space-y-3">
                {featureStories.map((story) => (
                  <div 
                    key={story.id}
                    className="bg-card p-4 rounded-lg border border-border/50 hover:border-border hover:shadow-md transition-all duration-200"
                    data-testid={`card-story-${story.id}`}
                  >
                    <div 
                      className="cursor-pointer"
                      onClick={() => onStoryClick(story.id)}
                    >
                      <h4 className="text-sm font-medium text-foreground mb-1">{story.name.replace(/^Story (\d+):/, 'Functionality $1:')}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {story.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        </div>
      )}

      <EntityFooter entities={entityNames} />
    </section>
  );
}
