import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { MessageCircle, Bot, Library } from "lucide-react";
import Header from "@/components/header";
import Breadcrumb from "@/components/breadcrumb";
import CapabilityHierarchyPanel from "@/components/capability-hierarchy-panel";
import CapabilitiesGrid from "@/components/capabilities-grid";
import ProcessFlows from "@/components/process-flows";
import Stories from "@/components/stories";
import StoryDetail from "@/components/story-detail";
import TraceabilityMatrix from "@/components/traceability-matrix";
import EntitiesList from "@/components/entities-list";
import EntityModal from "@/components/entity-modal";
import AIAssistant from "@/components/ai-assistant";
import AnnotationSystem from "@/components/annotation-system";
import FeedbackInbox from "@/components/feedback-inbox";
import type { Annotation, FeedbackStatus } from "@/components/annotation-system";
import type { Capability, ProcessFlow, Story } from "@shared/schema";

type ViewType = "capabilities" | "processFlows" | "stories" | "storyDetail" | "traceability" | "entities" | "feedbackInbox" | "glossary";

interface NavigationState {
  view: ViewType;
  capabilityId?: string;
  subCapability?: string;
  processFlowId?: string;
  storyId?: string;
}

export default function Portal() {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const [navigation, setNavigation] = useState<NavigationState>({
    view: "capabilities"
  });
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [isLeftPanelCollapsed, setIsLeftPanelCollapsed] = useState<boolean>(false);

  // Handle URL parameters on load
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const capability = params.get('capability');
    const subCapability = params.get('subCapability');
    
    if (capability && subCapability) {
      // Navigate directly to the process flows for the specified capability and sub-capability
      setNavigation({ 
        view: "processFlows", 
        capabilityId: capability, 
        subCapability: decodeURIComponent(subCapability) 
      });
    }
  }, [searchString]);

  const { data: capabilities } = useQuery<Capability[]>({
    queryKey: ["/api/capabilities"],
  });

  const { data: processFlows } = useQuery<ProcessFlow[]>({
    queryKey: ["/api/process-flows"],
    enabled: !!navigation.capabilityId,
  });

  const { data: stories } = useQuery<Story[]>({
    queryKey: ["/api/stories"],
    enabled: !!navigation.processFlowId,
  });

  const currentCapability = capabilities?.find(c => c.id === navigation.capabilityId);
  const currentProcessFlow = processFlows?.find(pf => pf.id === navigation.processFlowId);
  const currentStory = stories?.find(s => s.id === navigation.storyId);

  const navigateToCapability = (capabilityId: string, subCapability?: string) => {
    setNavigation({ view: "processFlows", capabilityId, subCapability });
  };

  const navigateToProcessFlow = (processFlowId: string) => {
    setNavigation({ 
      view: "stories", 
      capabilityId: navigation.capabilityId,
      subCapability: navigation.subCapability,
      processFlowId 
    });
  };

  const navigateToStory = (storyId: string) => {
    setNavigation({ 
      view: "storyDetail", 
      capabilityId: navigation.capabilityId,
      subCapability: navigation.subCapability,
      processFlowId: navigation.processFlowId,
      storyId 
    });
  };

  const navigateToTraceability = () => {
    setNavigation({ view: "traceability" });
  };

  const navigateToCapabilities = () => {
    setLocation("/"); // Go to landing page instead
  };

  const navigateToEntities = () => {
    setNavigation({ view: "entities" });
  };

  const navigateToGlossary = () => {
    setNavigation({ view: "glossary" });
  };

  const navigateToFeedbackInbox = () => {
    setNavigation({ view: "feedbackInbox" });
  };

  const navigateBack = (view: ViewType) => {
    switch (view) {
      case "capabilities":
        setNavigation({ view: "capabilities" });
        break;
      case "processFlows":
        setNavigation({ view: "processFlows", capabilityId: navigation.capabilityId, subCapability: navigation.subCapability });
        break;
      case "stories":
        setNavigation({ 
          view: "stories", 
          capabilityId: navigation.capabilityId,
          subCapability: navigation.subCapability,
          processFlowId: navigation.processFlowId 
        });
        break;
    }
  };

  const handleEntityClick = (entity: string) => {
    setSelectedEntity(entity);
  };

  const closeEntityModal = () => {
    setSelectedEntity(null);
  };

  // Annotation handlers
  const handleAddAnnotation = (annotation: Omit<Annotation, "id" | "timestamp" | "replies">) => {
    const newAnnotation: Annotation = {
      ...annotation,
      id: Date.now().toString(),
      timestamp: new Date(),
      replies: []
    };
    setAnnotations(prev => [...prev, newAnnotation]);
  };

  const handleUpdateAnnotation = (id: string, updates: Partial<Annotation>) => {
    setAnnotations(prev =>
      prev.map(annotation =>
        annotation.id === id ? { ...annotation, ...updates } : annotation
      )
    );
  };

  const handleDeleteAnnotation = (id: string) => {
    setAnnotations(prev => prev.filter(annotation => annotation.id !== id));
  };

  const handleAddReply = (annotationId: string, reply: Omit<import("@/components/annotation-system").AnnotationReply, "id" | "timestamp">) => {
    setAnnotations(prev =>
      prev.map(annotation =>
        annotation.id === annotationId
          ? {
              ...annotation,
              replies: [
                ...annotation.replies,
                {
                  ...reply,
                  id: Date.now().toString(),
                  timestamp: new Date()
                }
              ]
            }
          : annotation
      )
    );
  };

  const handleNavigateToAnnotation = (annotationId: string) => {
    // In a real implementation, this would scroll to the annotation location
    console.log("Navigate to annotation:", annotationId);
  };

  const handleCapabilityHierarchySelect = (capabilityId: string) => {
    // Navigate to landing page with selected capability
    setLocation(`/?capability=${capabilityId}`);
  };

  const handleSubCapabilityFromHierarchy = (capabilityId: string, subCapabilityName: string) => {
    // Navigate to process flows for the selected sub-capability
    setNavigation({ 
      view: "processFlows", 
      capabilityId: capabilityId, 
      subCapability: subCapabilityName 
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header 
        onTraceabilityClick={navigateToTraceability}
        onEntitiesClick={navigateToEntities}
        onHomeClick={navigateToCapabilities}
        onGlossaryClick={navigateToGlossary}
      />
      
      <div className="flex">
        {/* Left Panel - Capability Hierarchy */}
        <CapabilityHierarchyPanel
          isCollapsed={isLeftPanelCollapsed}
          onToggleCollapse={() => setIsLeftPanelCollapsed(!isLeftPanelCollapsed)}
          selectedCapability={navigation.capabilityId}
          onCapabilitySelect={handleCapabilityHierarchySelect}
          onSubCapabilityClick={handleSubCapabilityFromHierarchy}
        />
        
        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 ${isLeftPanelCollapsed ? 'ml-0' : 'ml-0'} px-6 py-8`}>
        <Breadcrumb 
          navigation={navigation}
          capability={currentCapability}
          processFlow={currentProcessFlow}
          story={currentStory}
          onNavigate={navigateBack}
          onHomeNavigate={navigateToCapabilities}
        />

        {navigation.view === "capabilities" && (
          <CapabilitiesGrid onCapabilityClick={navigateToCapability} />
        )}

        {navigation.view === "processFlows" && navigation.capabilityId && (
          <ProcessFlows 
            capabilityId={navigation.capabilityId}
            subCapability={navigation.subCapability}
            onProcessFlowClick={navigateToProcessFlow}
            onEntityClick={handleEntityClick}
          />
        )}

        {navigation.view === "stories" && navigation.processFlowId && (
          <Stories 
            processFlowId={navigation.processFlowId}
            onStoryClick={navigateToStory}
          />
        )}

        {navigation.view === "storyDetail" && navigation.storyId && (
          <StoryDetail storyId={navigation.storyId} onEntityClick={handleEntityClick} />
        )}

        {navigation.view === "traceability" && (
          <TraceabilityMatrix />
        )}

        {navigation.view === "entities" && (
          <EntitiesList onEntityClick={handleEntityClick} />
        )}

        {navigation.view === "feedbackInbox" && (
          <FeedbackInbox
            annotations={annotations}
            onUpdateAnnotation={handleUpdateAnnotation}
            onNavigateToAnnotation={handleNavigateToAnnotation}
          />
        )}

        {navigation.view === "glossary" && (
          <div className="bg-card p-8 rounded-lg border border-border">
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <Library className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h4 className="text-lg font-medium text-foreground mb-2">Glossary Explorer</h4>
                <p className="text-sm text-muted-foreground">
                  Business terminology and definitions explorer will appear here.
                </p>
              </div>
            </div>
          </div>
        )}
        </main>
      </div>

      {/* Floating AI Assistant Toggle */}
      <button
        onClick={() => setIsAIAssistantOpen(!isAIAssistantOpen)}
        className="fixed bottom-6 right-6 w-12 h-12 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 transition-colors flex items-center justify-center z-40"
        data-testid="button-ai-assistant"
      >
        <Bot size={20} />
      </button>

      {/* AI Assistant Panel */}
      <AIAssistant
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
      />

      <EntityModal 
        entity={selectedEntity || ""}
        isOpen={!!selectedEntity}
        onClose={closeEntityModal}
      />

      {/* Annotation System */}
      <AnnotationSystem
        annotations={annotations}
        onAddAnnotation={handleAddAnnotation}
        onUpdateAnnotation={handleUpdateAnnotation}
        onDeleteAnnotation={handleDeleteAnnotation}
        onAddReply={handleAddReply}
      />
    </div>
  );
}
