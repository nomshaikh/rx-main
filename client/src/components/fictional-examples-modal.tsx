import { X, BookOpen, Sparkles, Copy } from "lucide-react";
import { useState } from "react";

interface FictionalExamplesModalProps {
  isOpen: boolean;
  onClose: () => void;
  storyName: string;
}

export default function FictionalExamplesModal({ isOpen, onClose, storyName }: FictionalExamplesModalProps) {
  const [showPromptHelper, setShowPromptHelper] = useState(false);
  
  if (!isOpen) return null;

  const examples = [
    {
      title: "Training Duration Example",
      scenario: "If a pilot trains on equipment type 320 for QCQ6, and training duration is 90 minutes, the system applies 60 minutes (since 2/3 is 60, and it meets the minimum).",
      context: "This illustrates how the system calculates minimum training requirements with fractional rules."
    },
    {
      title: "Reserve Guarantee",
      scenario: "A reserve pilot with 85 hours guarantee who flies 15 duty days would have their guarantee decremented by 15/30 * 85 = 42.5 hours, leaving 42.5 hours remaining.",
      context: "Shows how daily duty flights reduce monthly guarantee calculations proportionally."
    },
    {
      title: "Status Code Override",
      scenario: "If a pilot has VAC status on a scheduled duty day, the system skips guarantee decrements and maintains their full monthly allocation.",
      context: "Demonstrates how special status codes like vacation override normal business rules."
    },
    {
      title: "Longevity Adjustment",
      scenario: "A 15-year pilot receives a 1.2x multiplier on their base guarantee, so an 85-hour guarantee becomes 102 hours after longevity is applied.",
      context: "Explains how years of service affect compensation through multiplier adjustments."
    },
    {
      title: "New Hire Special Credit",
      scenario: "A pilot hired on January 15, 2024 receives 150 minutes of special credit per duty day for their first month, totaling 3,000 minutes for 20 duty days.",
      context: "Shows how new hire rules provide additional compensation during initial employment period."
    },
    {
      title: "Partial Month Pro-Rata",
      scenario: "A pilot starting mid-month on January 15th gets a pro-rated guarantee of 17/31 days = 54.8% of their full monthly guarantee amount.",
      context: "Illustrates proportional calculations for pilots who don't work complete calendar months."
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-6">
      <div className="bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] w-full max-w-5xl max-h-[85vh] overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="p-8 pb-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-7 h-7 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full flex items-center justify-center shadow-sm">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 leading-tight">Fictional Examples</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                Concrete scenarios to help understand business rules for {storyName}
              </p>
            </div>
            <button
              onClick={onClose}
              className="ml-6 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-all duration-200"
              data-testid="close-fictional-examples-modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Generate More Button */}
        <div className="px-8 py-4 border-b border-gray-100 bg-gray-50/30">
          <button
            onClick={() => setShowPromptHelper(!showPromptHelper)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate New Fictional Examples</span>
          </button>
        </div>

        {/* Prompt Helper */}
        {showPromptHelper && (
          <div className="p-8 bg-blue-50 border-b border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-3">AI Prompt for Generating Fictional Examples</h3>
            <div className="bg-white border border-blue-200 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Copy this prompt to generate more fictional examples:</span>
                <button 
                  onClick={() => navigator.clipboard.writeText(`Generate realistic fictional examples for the story: "${storyName}"

Create concrete scenarios that help understand business rules, following this format:

**Example Structure:**
- Title: [descriptive name]
- Scenario: [detailed realistic example with specific data/numbers]
- Context: [explanation of what business rule this illustrates]

Focus on:
1. Realistic pilot payroll scenarios with actual numbers
2. Edge cases and boundary conditions
3. Multi-step business rule interactions
4. Clear cause-and-effect relationships
5. Practical situations users would encounter

Generate 6 diverse fictional examples that cover different aspects of the business rules in "${storyName}". Use realistic pilot data, times, rates, and calculations.`)}
                  className="text-blue-600 hover:text-blue-700 p-1"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="text-sm bg-gray-50 p-3 rounded border text-gray-700 font-mono leading-relaxed max-h-40 overflow-y-auto">
                Generate realistic fictional examples for the story: "{storyName}"
                <br /><br />
                Create concrete scenarios that help understand business rules, following this format:
                <br /><br />
                <strong>Example Structure:</strong>
                <br />- Title: [descriptive name]
                <br />- Scenario: [detailed realistic example with specific data/numbers]
                <br />- Context: [explanation of what business rule this illustrates]
                <br /><br />
                Focus on: Realistic pilot payroll scenarios, Edge cases and boundary conditions, Multi-step business rule interactions, Clear cause-and-effect relationships, Practical user situations
                <br /><br />
                Generate 6 diverse fictional examples covering different aspects of the business rules in "{storyName}".
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 pt-6">
          <div className="max-h-[500px] overflow-y-auto pr-2">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {examples.map((example, index) => (
                <div 
                  key={index} 
                  className="bg-white border border-blue-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 hover:border-blue-200 group"
                >
                  <h3 className="font-semibold text-gray-900 text-lg leading-tight group-hover:text-blue-900 transition-colors mb-4">
                    {example.title}
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Scenario */}
                    <div className="group/field">
                      <div className="flex items-center space-x-2 mb-3">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                        <span className="font-medium text-blue-800 text-sm tracking-wide uppercase">Scenario</span>
                      </div>
                      <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4">
                        <p className="text-gray-800 leading-relaxed font-medium text-sm">
                          {example.scenario}
                        </p>
                      </div>
                    </div>
                    
                    {/* Context */}
                    <div className="group/field">
                      <div className="flex items-center space-x-2 mb-3">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                        <span className="font-medium text-blue-800 text-sm tracking-wide uppercase">Context</span>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed pl-4 border-l-2 border-blue-100 italic">
                        {example.context}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 pt-6 border-t border-gray-100 bg-gray-50/30">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-all duration-200 shadow-sm hover:shadow-md"
              data-testid="close-fictional-examples"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}