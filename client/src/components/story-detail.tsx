import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AlertTriangle, TestTube, BookOpen, Edit, Save, X, Upload, FileCode } from "lucide-react";
import EntityFooter from "@/components/entity-footer";
import MissingTermsModal from "@/components/missing-terms-modal";
import TestCasesModal from "@/components/test-cases-modal";
import FictionalExamplesModal from "@/components/fictional-examples-modal";
import type { Story } from "@shared/schema";

interface StoryDetailProps {
  storyId: string;
  onEntityClick?: (entity: string) => void;
}

// Business terms definitions used across pilot payroll stories
const businessTerms = {
  "Bid Period": "Monthly scheduling cycle where pilots submit preferences for flight assignments and schedules.",
  "Credit Time": "Additional compensation minutes applied to pilot pay based on specific operational circumstances.",
  "DECREMENT-OE-GUARANTEE": "Status code indicating a pilot is eligible for guarantee deductions due to certain operational activities.",
  "Guarantee": "Contractual minimum monthly pay commitment ensuring pilots receive baseline compensation regardless of actual flight time.",
  "Guarantee Day Count": "Number of days remaining in the guarantee calculation period for determining pro-rated pay adjustments.",
  "Guarantee Start Date": "The effective date when a pilot's monthly guarantee period begins for pay calculation purposes.",
  "Implementation Date": "The official date when new contractual rules or system changes take effect (e.g., 2023 PWA implementation date of 22099).",
  "Longevity": "Additional compensation based on years of service with the company, applied as credits or pay adjustments.",
  "New Hire": "Pilot hired after a specific implementation date who is subject to special compensation rules and credit calculations.",
  "Partial Month Employment": "Employment situation where a pilot works less than a full month, requiring pro-rated guarantee calculations.",
  "PWA": "Pilot Working Agreement - the collective bargaining agreement defining compensation, work rules, and operational procedures.",
  "Schedule Date": "The date used to determine which compensation rules apply to a pilot's pay calculation.",
  "Special Credit": "Additional compensation minutes awarded to new hire pilots (e.g., 150 minutes per day) based on contractual agreements.",
  "Status Code": "System identifier indicating a pilot's current operational status affecting pay calculations and guarantee eligibility."
};

export default function StoryDetail({ storyId, onEntityClick }: StoryDetailProps) {
  const { data: story, isLoading } = useQuery<Story>({
    queryKey: ["/api/stories", storyId],
  });

  // Modal states - must be at top level before any returns
  const [showMissingTermsModal, setShowMissingTermsModal] = useState(false);
  const [showTestCasesModal, setShowTestCasesModal] = useState(false);
  const [showFictionalExamplesModal, setShowFictionalExamplesModal] = useState(false);
  
  // Business terms editing states
  const [editingTerms, setEditingTerms] = useState<Record<string, boolean>>({});
  const [termDefinitions, setTermDefinitions] = useState<Record<string, string>>(businessTerms);
  const [showCascadeError, setShowCascadeError] = useState(false);

  const openMissingTermsModal = () => setShowMissingTermsModal(true);
  const closeMissingTermsModal = () => setShowMissingTermsModal(false);
  
  const openTestCasesModal = () => setShowTestCasesModal(true);
  const closeTestCasesModal = () => setShowTestCasesModal(false);
  
  const openFictionalExamplesModal = () => setShowFictionalExamplesModal(true);
  const closeFictionalExamplesModal = () => setShowFictionalExamplesModal(false);
  
  // Business terms editing functions
  const startEditingTerm = (term: string) => {
    setEditingTerms(prev => ({ ...prev, [term]: true }));
  };
  
  const cancelEditingTerm = (term: string) => {
    setEditingTerms(prev => ({ ...prev, [term]: false }));
    setTermDefinitions(prev => ({ ...prev, [term]: businessTerms[term as keyof typeof businessTerms] })); // Reset to original
  };
  
  const saveTermDefinition = (term: string) => {
    setEditingTerms(prev => ({ ...prev, [term]: false }));
    // In real app, this would save to backend
    console.log(`Saved definition for ${term}: ${termDefinitions[term]}`);
  };
  
  const updateTermDefinition = (term: string, definition: string) => {
    setTermDefinitions(prev => ({ ...prev, [term]: definition }));
  };
  
  const handleCascadeToAll = () => {
    setShowCascadeError(true);
    setTimeout(() => setShowCascadeError(false), 5000); // Hide after 5 seconds
  };

  // Build breadcrumbs for the modal
  const getBreadcrumbs = () => {
    return ["Capabilities", "Run Pilot Payroll", "Calculate Monthly Pilot Time Data & Payroll", "Stories"];
  };

  if (isLoading) {
    return (
      <section className="mb-12">
        <div className="h-8 bg-muted rounded mb-8 w-2/3"></div>
        <div className="space-y-8">
          {[...Array(6)].map((_, i) => (
            <div key={i}>
              <div className="h-6 bg-muted rounded mb-3 w-1/4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!story) {
    return (
      <section className="mb-12">
        <h2 className="text-2xl font-medium text-foreground mb-8">Feature not found</h2>
      </section>
    );
  }

  // Get sorted business terms alphabetically
  const sortedTerms = Object.entries(termDefinitions).sort(([a], [b]) => a.localeCompare(b));

  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-medium text-foreground mb-2">{story.name.replace(/^Story (\d+):/, 'Functionality $1:')}</h2>
        </div>
        
        {/* Quick Action Links */}
        <div className="flex items-center space-x-2">
          <button
            onClick={openTestCasesModal}
            className="flex items-center space-x-1.5 text-xs text-gray-600 hover:text-green-700 hover:bg-green-50 px-2 py-1.5 rounded transition-colors group"
            data-testid="test-cases-link"
          >
            <TestTube className="w-3 h-3" />
            <span>Test Cases</span>
          </button>
          
          <button
            onClick={openFictionalExamplesModal}
            className="flex items-center space-x-1.5 text-xs text-gray-600 hover:text-blue-700 hover:bg-blue-50 px-2 py-1.5 rounded transition-colors group"
            data-testid="fictional-examples-link"
          >
            <BookOpen className="w-3 h-3" />
            <span>Examples</span>
          </button>
          
          <button
            onClick={() => window.open(`/evidence-trail/${storyId}`, '_blank')}
            className="flex items-center space-x-1.5 text-xs text-gray-600 hover:text-purple-700 hover:bg-purple-50 px-2 py-1.5 rounded transition-colors group"
            data-testid="evidence-trail-link"
          >
            <FileCode className="w-3 h-3" />
            <span>Evidence Trail</span>
          </button>
          
          <button
            onClick={openMissingTermsModal}
            className="flex items-center space-x-1.5 text-xs text-gray-600 hover:text-amber-700 hover:bg-amber-50 px-2 py-1.5 rounded transition-colors group"
            data-testid="missing-terms-link"
          >
            <AlertTriangle className="w-3 h-3" />
            <span>Missing Terms</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content - Left Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Business Value */}
          <div>
            <h3 className="text-base font-medium text-foreground mb-4">Business Value</h3>
            <p className="text-sm text-foreground leading-relaxed">
              Ensures newly hired pilots receive correct compensation according to the special rules defined in the 2023 PWA implementation, maintaining contractual compliance and fair compensation practices that support recruitment and retention.
            </p>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-base font-medium text-foreground mb-4">Description</h3>
            <p className="text-sm text-foreground leading-relaxed">
              For pilots hired after the 2023 PWA implementation date (22099), the system must apply special credit rules and calculate appropriate compensation based on their hire date and status.
            </p>
          </div>

          {/* Acceptance Criteria */}
          <div>
            <h3 className="text-base font-medium text-foreground mb-4">Acceptance Criteria</h3>
            <div className="space-y-3 text-sm text-foreground leading-relaxed">
              <div className="flex items-start">
                <span className="mr-3 text-xs font-medium text-muted-foreground bg-muted rounded-full w-5 h-5 flex items-center justify-center">1</span>
                <span>The system must check if the schedule date is on or after the 2023 PWA implementation date (22099).</span>
              </div>
              <div className="flex items-start">
                <span className="mr-3 text-xs font-medium text-muted-foreground bg-muted rounded-full w-5 h-5 flex items-center justify-center">2</span>
                <span>For eligible new hires, the system must apply a special credit of 150 minutes per day.</span>
              </div>
              <div className="flex items-start">
                <span className="mr-3 text-xs font-medium text-muted-foreground bg-muted rounded-full w-5 h-5 flex items-center justify-center">3</span>
                <span>Status codes must be checked against DECREMENT-OE-GUARANTEE to determine eligibility for new hire pay.</span>
              </div>
              <div className="flex items-start">
                <span className="mr-3 text-xs font-medium text-muted-foreground bg-muted rounded-full w-5 h-5 flex items-center justify-center">4</span>
                <span>If the guarantee start date is valid and the guarantee day description is 'NEW', the system must set appropriate guarantee values and adjust for longevity.</span>
              </div>
              <div className="flex items-start">
                <span className="mr-3 text-xs font-medium text-muted-foreground bg-muted rounded-full w-5 h-5 flex items-center justify-center">5</span>
                <span>New hire pay calculations must only apply when the guarantee day count is greater than 0.</span>
              </div>
            </div>
          </div>

          {/* Boundary Conditions */}
          <div>
            <h3 className="text-base font-medium text-foreground mb-4">Boundary Conditions:</h3>
            <div className="space-y-3 text-sm text-foreground leading-relaxed">
              <div className="flex items-start">
                <span className="mr-3 text-xs font-medium text-muted-foreground bg-muted rounded-full w-5 h-5 flex items-center justify-center">1</span>
                <span>New hire pay rules only apply to pilots hired after the 2023 implementation date (22099).</span>
              </div>
              <div className="flex items-start">
                <span className="mr-3 text-xs font-medium text-muted-foreground bg-muted rounded-full w-5 h-5 flex items-center justify-center">2</span>
                <span>Special credits must not be applied if the status code indicates the pilot is not eligible.</span>
              </div>
              <div className="flex items-start">
                <span className="mr-3 text-xs font-medium text-muted-foreground bg-muted rounded-full w-5 h-5 flex items-center justify-center">3</span>
                <span>Guarantee calculations must properly account for partial month employment for new hires.</span>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="bg-white border border-purple-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
              <h3 className="text-sm font-medium text-gray-900 tracking-wide uppercase">Links</h3>
            </div>
            <div className="space-y-3 pl-4 border-l-2 border-purple-100">
              <div className="text-sm text-gray-600">
                <span className="font-medium">Entities touched</span> → 
                {story.entities?.map((entity, index) => (
                  <button 
                    key={index}
                    className="text-primary hover:text-primary/80 ml-1 font-medium hover:underline transition-colors"
                    onClick={() => onEntityClick?.(entity)}
                    data-testid={`entity-link-${index}`}
                  >
                    [{entity}]
                  </button>
                ))}
              </div>
              {story.downstream && (
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Downstream dependency</span> → {story.downstream}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Inputs & Outputs - Right Column */}
        <div className="space-y-6">
          {/* Inputs */}
          <div className="bg-white border border-indigo-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></div>
              <h3 className="text-sm font-medium text-gray-900 tracking-wide uppercase">Inputs</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {story.inputs?.map((input, index) => (
                <button 
                  key={index}
                  className="text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 hover:border-indigo-300 px-3 py-1.5 rounded-full font-medium transition-all duration-200 hover:shadow-sm"
                  onClick={() => onEntityClick?.(input)}
                  data-testid={`entity-input-${index}`}
                >
                  [{input}]
                </button>
              ))}
            </div>
          </div>

          {/* Outputs */}
          <div className="bg-white border border-teal-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-1.5 h-1.5 bg-teal-400 rounded-full"></div>
              <h3 className="text-sm font-medium text-gray-900 tracking-wide uppercase">Outputs</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {story.outputs?.map((output, index) => (
                <span 
                  key={index} 
                  className="text-xs text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-full font-medium"
                >
                  [{output}]
                </span>
              ))}
            </div>
          </div>

          {/* Business Terms Used */}
          <div className="bg-white border border-amber-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-1.5 h-1.5 bg-amber-400 rounded-full"></div>
                <h3 className="text-sm font-medium text-gray-900 tracking-wide uppercase">Business Terms Used</h3>
              </div>
              <button
                onClick={handleCascadeToAll}
                className="flex items-center space-x-2 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
                data-testid="cascade-to-all-button"
              >
                <Upload className="w-3 h-3" />
                <span>Cascade to all</span>
              </button>
            </div>
            
            {/* Error Message */}
            {showCascadeError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <p className="text-sm text-red-700 font-medium">
                    Failed to cascade definitions: Access denied. Contact system administrator to apply changes across all projects.
                  </p>
                </div>
              </div>
            )}
            
            <div className="max-h-96 overflow-y-auto pr-2">
              <div className="space-y-4">
                {sortedTerms.map(([term, definition]) => (
                  <div key={term} className="bg-amber-50/30 border border-amber-100 rounded-xl p-4 hover:shadow-sm transition-all duration-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-semibold text-sm text-gray-900">{term}</div>
                      <div className="flex items-center space-x-1">
                        {editingTerms[term] ? (
                          <>
                            <button
                              onClick={() => saveTermDefinition(term)}
                              className="p-1 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
                              data-testid={`save-term-${term}`}
                            >
                              <Save className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => cancelEditingTerm(term)}
                              className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded transition-colors"
                              data-testid={`cancel-term-${term}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => startEditingTerm(term)}
                            className="p-1 text-amber-600 hover:text-amber-700 hover:bg-amber-50 rounded transition-colors"
                            data-testid={`edit-term-${term}`}
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {editingTerms[term] ? (
                      <textarea
                        value={definition}
                        onChange={(e) => updateTermDefinition(term, e.target.value)}
                        className="w-full p-3 text-xs text-gray-700 leading-relaxed border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 resize-none bg-white"
                        rows={3}
                        data-testid={`term-textarea-${term}`}
                      />
                    ) : (
                      <div className="text-xs text-gray-600 leading-relaxed pl-4 border-l-2 border-amber-200">
                        {definition}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      <EntityFooter entities={story.entities || []} onEntityClick={onEntityClick} />

      {/* Modals */}
      {showMissingTermsModal && story && (
        <MissingTermsModal
          isOpen={showMissingTermsModal}
          onClose={closeMissingTermsModal}
          storyName={story.name}
          businessValue={story.businessPurpose || story.description || ""}
          breadcrumbs={getBreadcrumbs()}
          storyContent={`${story.description} ${story.rules?.join(' ')} ${story.boundaries?.join(' ')}`}
        />
      )}
      
      {showTestCasesModal && story && (
        <TestCasesModal
          isOpen={showTestCasesModal}
          onClose={closeTestCasesModal}
          storyName={story.name}
        />
      )}
      
      {showFictionalExamplesModal && story && (
        <FictionalExamplesModal
          isOpen={showFictionalExamplesModal}
          onClose={closeFictionalExamplesModal}
          storyName={story.name}
        />
      )}
    </section>
  );
}
