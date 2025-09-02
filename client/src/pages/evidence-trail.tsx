import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { FileCode, ExternalLink, ArrowLeft } from "lucide-react";
import type { Story, ProcessFlow } from "@shared/schema";

// Sample program files data - in real app this would come from API
const programFiles = [
  {
    id: "PYRL001",
    name: "PYRL001-CALC-GUARANTEE.cbl",
    type: "COBOL",
    description: "Main guarantee calculation program",
    path: "/src/cobol/payroll/PYRL001-CALC-GUARANTEE.cbl",
    lastModified: "2024-01-15"
  },
  {
    id: "PYRL002", 
    name: "PYRL002-NEW-HIRE-RULES.cbl",
    type: "COBOL",
    description: "New hire specific compensation rules",
    path: "/src/cobol/payroll/PYRL002-NEW-HIRE-RULES.cbl",
    lastModified: "2024-01-12"
  },
  {
    id: "BATCH001",
    name: "BATCH001-MONTHLY-PROCESSING.jcl",
    type: "JCL",
    description: "Monthly payroll batch processing job",
    path: "/jcl/payroll/BATCH001-MONTHLY-PROCESSING.jcl",
    lastModified: "2024-01-10"
  },
  {
    id: "PYRL003",
    name: "PYRL003-STATUS-VALIDATION.cbl", 
    type: "COBOL",
    description: "Status code validation and processing",
    path: "/src/cobol/payroll/PYRL003-STATUS-VALIDATION.cbl",
    lastModified: "2024-01-08"
  },
  {
    id: "BATCH002",
    name: "BATCH002-GUARANTEE-CALC.jcl",
    type: "JCL", 
    description: "Guarantee calculation batch job control",
    path: "/jcl/payroll/BATCH002-GUARANTEE-CALC.jcl",
    lastModified: "2024-01-05"
  }
];

export default function EvidenceTrail() {
  const params = useParams();
  const storyId = params.storyId;

  const { data: story, isLoading: storyLoading } = useQuery<Story>({
    queryKey: ["/api/stories", storyId],
  });

  const { data: processFlow, isLoading: processFlowLoading } = useQuery<ProcessFlow>({
    queryKey: ["/api/process-flows", story?.processFlowId],
    enabled: !!story?.processFlowId,
  });

  if (storyLoading || processFlowLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-6xl mx-auto">
          <div className="h-8 bg-muted rounded mb-8 w-2/3"></div>
          <div className="space-y-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-20 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-medium text-foreground mb-8">Story not found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center space-x-4 mb-4">
              <button
                onClick={() => window.close()}
                className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="back-button"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Story</span>
              </button>
            </div>
            <h1 className="text-2xl font-medium text-foreground mb-2">Evidence Trail</h1>
            <p className="text-sm text-muted-foreground">
              Technical implementation artifacts for: <span className="font-medium">{story.name}</span>
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <FileCode className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        {/* Process Flow Info */}
        {processFlow && (
          <div className="bg-card p-6 rounded-lg border border-border mb-8">
            <h2 className="text-lg font-medium text-foreground mb-2">Process Flow Context</h2>
            <h3 className="text-base font-medium text-purple-700 mb-2">{processFlow.name}</h3>
            <p className="text-sm text-muted-foreground">{processFlow.description}</p>
            <div className="mt-4 flex items-center space-x-2">
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-medium">
                {processFlow.type}
              </span>
              {processFlow.features && processFlow.features.map((feature, index) => (
                <span key={index} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">
                  {feature}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Programs Section */}
        <div className="bg-card p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-foreground">Implementation Programs</h2>
            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>COBOL Programs</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>JCL Scripts</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {programFiles.map((program) => (
              <div 
                key={program.id}
                className={`border-l-3 pl-6 py-4 rounded-r-lg transition-all hover:shadow-sm ${
                  program.type === 'COBOL' 
                    ? 'border-blue-200 bg-blue-50/20 hover:bg-blue-50/40' 
                    : 'border-green-200 bg-green-50/20 hover:bg-green-50/40'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${
                      program.type === 'COBOL' ? 'bg-blue-500' : 'bg-green-500'
                    }`}></div>
                    <div>
                      <h3 className={`text-sm font-medium ${
                        program.type === 'COBOL' ? 'text-blue-900' : 'text-green-900'
                      }`}>
                        {program.name}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1">{program.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      program.type === 'COBOL' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {program.type}
                    </span>
                    <button
                      onClick={() => window.open(`https://github.com/company/payroll${program.path}`, '_blank')}
                      className="flex items-center space-x-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      data-testid={`program-link-${program.id}`}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>View Source</span>
                    </button>
                  </div>
                </div>
                
                <div className="text-xs text-gray-200 font-mono mb-2 ml-5">
                  {program.path}
                </div>
                
                <div className="text-xs text-muted-foreground ml-5">
                  Last Modified: {program.lastModified}
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {programFiles.length === 0 && (
            <div className="text-center py-12">
              <FileCode className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No Programs Found</h3>
              <p className="text-sm text-muted-foreground">
                No implementation programs have been linked to this story yet.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}