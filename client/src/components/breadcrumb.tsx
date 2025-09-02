import type { Capability, ProcessFlow, Story } from "@shared/schema";

interface NavigationState {
  view: string;
  capabilityId?: string;
  processFlowId?: string;
  storyId?: string;
}

interface BreadcrumbProps {
  navigation: NavigationState;
  capability?: Capability;
  processFlow?: ProcessFlow;
  story?: Story;
  onNavigate: (view: "capabilities" | "processFlows" | "stories") => void;
  onHomeNavigate?: () => void;
}

export default function Breadcrumb({ 
  navigation, 
  capability, 
  processFlow, 
  story, 
  onNavigate,
  onHomeNavigate 
}: BreadcrumbProps) {
  if (navigation.view === "capabilities" || navigation.view === "traceability") {
    return (
      <nav className="mb-8">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            {navigation.view === "traceability" ? "Traceability" : "Capabilities"}
          </span>
        </div>
      </nav>
    );
  }

  return (
    <nav className="mb-8">
      {/* Type Indicators Row */}
      <div className="flex items-center space-x-1.5 text-[10px] text-blue-400/60 mb-1">
        <span className="font-medium">Capability</span>
        {capability && (
          <>
            <span className="text-[8px]">›</span>
            <span className="font-medium">Process Flow</span>
          </>
        )}
        {processFlow && (
          <>
            <span className="text-[8px]">›</span>
            <span className="font-medium">Functionality</span>
          </>
        )}
        {story && (
          <>
            <span className="text-[8px]">›</span>
            <span className="font-medium">Functionality</span>
          </>
        )}
      </div>
      
      {/* Navigation Breadcrumb Row */}
      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
        <button 
          className="hover:text-foreground transition-colors"
          onClick={() => onHomeNavigate ? onHomeNavigate() : onNavigate("capabilities")}
          data-testid="breadcrumb-capabilities"
        >
          Capabilities
        </button>
        
        {capability && (
          <>
            <span>›</span>
            {navigation.view === "processFlows" ? (
              <span className="font-medium text-foreground">{capability.name}</span>
            ) : (
              <button 
                className="hover:text-foreground transition-colors"
                onClick={() => onNavigate("processFlows")}
                data-testid="breadcrumb-capability"
              >
                {capability.name}
              </button>
            )}
          </>
        )}

        {processFlow && (
          <>
            <span>›</span>
            {navigation.view === "stories" ? (
              <span className="font-medium text-foreground">{processFlow.name}</span>
            ) : (
              <button 
                className="hover:text-foreground transition-colors"
                onClick={() => onNavigate("stories")}
                data-testid="breadcrumb-process-flow"
              >
                {processFlow.name}
              </button>
            )}
          </>
        )}

        {story && (
          <>
            <span>›</span>
            <span className="font-medium text-foreground">{story.name.replace(/^Story (\d+):/, 'Functionality $1:')}</span>
          </>
        )}
      </div>
    </nav>
  );
}
