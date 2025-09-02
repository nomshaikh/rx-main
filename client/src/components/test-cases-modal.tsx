import { X, Sparkles, Copy } from "lucide-react";
import { useState } from "react";

interface TestCasesModalProps {
  isOpen: boolean;
  onClose: () => void;
  storyName: string;
}

export default function TestCasesModal({ isOpen, onClose, storyName }: TestCasesModalProps) {
  const [showPromptHelper, setShowPromptHelper] = useState(false);
  
  if (!isOpen) return null;

  const happyCases = [
    {
      id: "HC-a7f3b2c1-4d8e-4e9f-b1c2-3d4e5f6789ab",
      scenario: "Standard New Hire Calculation",
      input: "Pilot hired 01/15/2024, Schedule Date: 01/20/2024, Status: ACTIVE",
      expected: "150 minutes special credit applied, guarantee calculated correctly",
      validation: "Credit = 150 min/day, Status = DECREMENT-OE-GUARANTEE eligible"
    },
    {
      id: "HC-b8e4c3d2-5e9f-5f1a-c2d3-4e5f6789abcd", 
      scenario: "Partial Month Employment",
      input: "New hire start date: 01/15/2024, Guarantee period: 01/15 - 01/31",
      expected: "Pro-rated guarantee for 17 days, longevity adjusted",
      validation: "Guarantee day count > 0, partial month calculation correct"
    },
    {
      id: "HC-c9f5d4e3-6f1a-612b-d3e4-5f6789abcdef",
      scenario: "Status Code Validation",
      input: "Pilot status: ACTIVE, DECREMENT-OE-GUARANTEE: YES",
      expected: "Special credit eligibility confirmed, standard processing",
      validation: "Status validation passed, credit rules applied"
    }
  ];

  const unhappyCases = [
    {
      id: "UC-d1a6e5f4-7a2b-723c-e4f5-6a789bcdefab",
      scenario: "Pre-Implementation Date Hire",
      input: "Pilot hired 01/10/2023, Schedule Date: 01/15/2024",
      expected: "No special credit applied, standard guarantee rules",
      validation: "Implementation date check fails, legacy rules applied"
    },
    {
      id: "UC-e2b7f6a5-8b3c-834d-f5a6-7b89cdefabcd",
      scenario: "Invalid Status Code",
      input: "Pilot status: INACTIVE, DECREMENT-OE-GUARANTEE: NO",
      expected: "Credit eligibility denied, exception logged",
      validation: "Status validation failed, no special processing"
    },
    {
      id: "UC-f3c8a7b6-9c4d-945e-a6b7-8c9defabcdef",
      scenario: "Zero Guarantee Day Count",
      input: "Guarantee day count: 0, Special credit requested",
      expected: "No processing, validation error returned",
      validation: "Boundary condition triggered, processing halted"
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-6">
      <div className="bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] w-full max-w-6xl max-h-[85vh] overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="p-8 pb-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2 leading-tight">Test Cases</h2>
              <p className="text-gray-600 leading-relaxed mb-4 text-sm">
                Systematic test scenarios for {storyName}
              </p>
            </div>
            <button
              onClick={onClose}
              className="ml-6 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-all duration-200"
              data-testid="close-test-cases-modal"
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
            <span>Generate More Test Cases</span>
          </button>
        </div>

        {/* Prompt Helper */}
        {showPromptHelper && (
          <div className="p-8 bg-blue-50 border-b border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-3">AI Prompt for Generating Test Cases</h3>
            <div className="bg-white border border-blue-200 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Copy this prompt to generate more test cases:</span>
                <button 
                  onClick={() => navigator.clipboard.writeText(`Generate comprehensive test cases for the story: "${storyName}"

Create both Happy Path (HC) and Unhappy/Edge (UC) test cases following this format:

**Happy Path Cases (HC):**
- ID: HC-[uuid] (generate unique UUIDs with HC- prefix)
- Scenario: [descriptive name]
- Input: [specific test data]
- Expected: [expected result]
- Validation: [validation criteria]

**Unhappy/Edge Cases (UC):**
- ID: UC-[uuid] (generate unique UUIDs with UC- prefix) 
- Scenario: [error/edge condition name]
- Input: [problematic test data]
- Expected: [expected error handling]
- Validation: [validation criteria]

Focus on:
1. Boundary conditions
2. Data validation scenarios
3. Business rule edge cases
4. Integration points
5. Error handling paths

Generate 5 happy path and 5 unhappy path test cases with realistic pilot payroll data.`)}
                  className="text-blue-600 hover:text-blue-700 p-1"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="text-sm bg-gray-50 p-3 rounded border text-gray-700 font-mono leading-relaxed max-h-40 overflow-y-auto">
                Generate comprehensive test cases for the story: "{storyName}"
                <br /><br />
                Create both Happy Path (HC) and Unhappy/Edge (UC) test cases following this format:
                <br /><br />
                <strong>Happy Path Cases (HC):</strong>
                <br />- ID: HC-[uuid] (generate unique UUIDs with HC- prefix)
                <br />- Scenario: [descriptive name]
                <br />- Input: [specific test data]
                <br />- Expected: [expected result]
                <br />- Validation: [validation criteria]
                <br /><br />
                <strong>Unhappy/Edge Cases (UC):</strong>
                <br />- ID: UC-[uuid] (generate unique UUIDs with UC- prefix)
                <br />- Scenario: [error/edge condition name]
                <br />- Input: [problematic test data]
                <br />- Expected: [expected error handling]
                <br />- Validation: [validation criteria]
                <br /><br />
                Focus on: Boundary conditions, Data validation, Business rule edge cases, Integration points, Error handling paths
                <br /><br />
                Generate 5 happy path and 5 unhappy path test cases with realistic pilot payroll data.
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Happy Cases */}
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-7 h-7 bg-gradient-to-r from-emerald-100 to-green-100 rounded-full flex items-center justify-center shadow-sm">
                  <span className="text-emerald-600 text-sm font-semibold">✓</span>
                </div>
                <h3 className="text-xl font-medium text-gray-900 tracking-tight">Happy Path Cases</h3>
              </div>
              
              <div className="max-h-[400px] overflow-y-auto pr-2 space-y-3">
                {happyCases.map((testCase, index) => (
                  <div 
                    key={testCase.id} 
                    className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 hover:border-emerald-200 group"
                  >
                    <div className="mb-4">
                      <h4 className="font-semibold text-gray-900 text-base leading-tight group-hover:text-emerald-900 transition-colors mb-2">
                        {testCase.scenario}
                      </h4>
                      <span className="text-xs text-gray-400 font-mono">
                        {testCase.id}
                      </span>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="group/field">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                          <span className="font-medium text-emerald-800 text-sm tracking-wide uppercase">Input</span>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed pl-4 border-l-2 border-emerald-100">
                          {testCase.input}
                        </p>
                      </div>
                      
                      <div className="group/field">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                          <span className="font-medium text-emerald-800 text-sm tracking-wide uppercase">Expected</span>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed pl-4 border-l-2 border-emerald-100">
                          {testCase.expected}
                        </p>
                      </div>
                      
                      <div className="group/field">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                          <span className="font-medium text-emerald-800 text-sm tracking-wide uppercase">Validation</span>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed pl-4 border-l-2 border-emerald-100">
                          {testCase.validation}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Unhappy Cases */}
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-7 h-7 bg-gradient-to-r from-rose-100 to-red-100 rounded-full flex items-center justify-center shadow-sm">
                  <span className="text-rose-600 text-sm font-semibold">!</span>
                </div>
                <h3 className="text-xl font-medium text-gray-900 tracking-tight">Edge & Error Cases</h3>
              </div>
              
              <div className="max-h-[400px] overflow-y-auto pr-2 space-y-3">
                {unhappyCases.map((testCase, index) => (
                  <div 
                    key={testCase.id} 
                    className="bg-white border border-rose-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 hover:border-rose-200 group"
                  >
                    <div className="mb-4">
                      <h4 className="font-semibold text-gray-900 text-base leading-tight group-hover:text-rose-900 transition-colors mb-2">
                        {testCase.scenario}
                      </h4>
                      <span className="text-xs text-gray-400 font-mono">
                        {testCase.id}
                      </span>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="group/field">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="w-1.5 h-1.5 bg-rose-400 rounded-full"></div>
                          <span className="font-medium text-rose-800 text-sm tracking-wide uppercase">Input</span>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed pl-4 border-l-2 border-rose-100">
                          {testCase.input}
                        </p>
                      </div>
                      
                      <div className="group/field">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="w-1.5 h-1.5 bg-rose-400 rounded-full"></div>
                          <span className="font-medium text-rose-800 text-sm tracking-wide uppercase">Expected</span>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed pl-4 border-l-2 border-rose-100">
                          {testCase.expected}
                        </p>
                      </div>
                      
                      <div className="group/field">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="w-1.5 h-1.5 bg-rose-400 rounded-full"></div>
                          <span className="font-medium text-rose-800 text-sm tracking-wide uppercase">Validation</span>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed pl-4 border-l-2 border-rose-100">
                          {testCase.validation}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 pt-6 border-t border-gray-100 bg-gray-50/30">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-all duration-200 shadow-sm hover:shadow-md"
              data-testid="close-test-cases"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}