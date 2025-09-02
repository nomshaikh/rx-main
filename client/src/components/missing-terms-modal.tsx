import { useState, useEffect } from "react";
import { X, AlertTriangle, Check, Eye, EyeOff } from "lucide-react";

interface Term {
  name: string;
  definition: string;
  isSuppressed: boolean;
}

interface MissingTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  storyName: string;
  businessValue: string;
  breadcrumbs: string[];
  storyContent: string;
}

export default function MissingTermsModal({
  isOpen,
  onClose,
  storyName,
  businessValue,
  breadcrumbs,
  storyContent
}: MissingTermsModalProps) {
  const [terms, setTerms] = useState<Term[]>([]);
  const [showSuppressed, setShowSuppressed] = useState(false);
  const [definitions, setDefinitions] = useState<Record<string, string>>({});

  // Extract business terms from story content
  useEffect(() => {
    if (storyContent) {
      // Mock extraction of business terms - in real app this would be more sophisticated
      const extractedTerms = [
        "PWA", "ULC", "Reserve Guarantee", "Bid Period", "Pro-Rata", 
        "Longevity", "Status Codes", "Rotation", "Decrement", "VAC", "SICK", "MIL"
      ];
      
      const mockTerms: Term[] = extractedTerms.map(term => ({
        name: term,
        definition: "",
        isSuppressed: false
      })).sort((a, b) => a.name.localeCompare(b.name));
      
      setTerms(mockTerms);
    }
  }, [storyContent]);

  const updateDefinition = (termName: string, definition: string) => {
    setDefinitions(prev => ({
      ...prev,
      [termName]: definition
    }));
  };

  const toggleSuppression = (termName: string) => {
    setTerms(prev => prev.map(term => 
      term.name === termName 
        ? { ...term, isSuppressed: !term.isSuppressed }
        : term
    ));
  };

  const saveDefinition = (termName: string) => {
    const definition = definitions[termName];
    if (definition?.trim()) {
      setTerms(prev => prev.map(term => 
        term.name === termName 
          ? { ...term, definition: definition.trim() }
          : term
      ));
      // In real app, this would save to backend
      console.log(`Saved definition for ${termName}: ${definition}`);
    }
  };

  // Show all terms, but filter based on showSuppressed toggle for display
  const visibleTerms = showSuppressed ? terms : terms.filter(term => !term.isSuppressed);
  const missingTerms = visibleTerms.filter(term => !term.definition);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-6">
      <div className="bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] w-full max-w-6xl max-h-[85vh] overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="p-8 pb-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-7 h-7 bg-gradient-to-r from-amber-100 to-orange-100 rounded-full flex items-center justify-center shadow-sm">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 leading-tight">Missing Terms</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm mb-2">
                Define business terms for: <span className="font-medium">{storyName}</span>
              </p>
              <nav className="text-xs text-gray-400 font-medium tracking-wide">
                {breadcrumbs.join(" / ")}
              </nav>
            </div>
            <button
              onClick={onClose}
              className="ml-6 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-all duration-200"
              data-testid="close-missing-terms-modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="px-8 py-4 bg-gray-50/50 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Missing Terms</h3>
              <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full font-medium">
                {missingTerms.length} {missingTerms.length === 1 ? 'term' : 'terms'}
              </span>
            </div>
            <button
              onClick={() => setShowSuppressed(!showSuppressed)}
              className="flex items-center space-x-2 text-sm text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-full transition-all duration-200"
              data-testid="toggle-suppressed-terms"
            >
              {showSuppressed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="font-medium">{showSuppressed ? 'Hide' : 'Show'} suppressed</span>
            </button>
          </div>
        </div>

        {/* Terms Table */}
        <div className="flex-1 overflow-y-auto p-8 pt-6">
          {missingTerms.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">All Terms Defined</h4>
              <p className="text-gray-600 max-w-sm mx-auto leading-relaxed">
                All business terms in this story have definitions or are marked as not important.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden border border-gray-200 rounded-lg">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900 w-1/4">Term</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Definition</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-900 w-32">Not Important</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-900 w-20">Save</th>
                  </tr>
                </thead>
                <tbody>
                  {missingTerms.map((term, index) => (
                    <tr key={term.name} className={`border-b border-gray-100 hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                      <td className="py-4 px-4 font-medium text-gray-900">
                        {term.name}
                      </td>
                      <td className="py-4 px-4">
                        <textarea
                          placeholder="Enter definition..."
                          value={definitions[term.name] || ''}
                          onChange={(e) => updateDefinition(term.name, e.target.value)}
                          className="w-full h-20 p-2 text-sm border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-none"
                          data-testid={`definition-input-${term.name}`}
                        />
                      </td>
                      <td className="py-4 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={term.isSuppressed}
                          onChange={() => toggleSuppression(term.name)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          data-testid={`suppress-checkbox-${term.name}`}
                        />
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => saveDefinition(term.name)}
                          disabled={!definitions[term.name]?.trim()}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          data-testid={`save-definition-${term.name}`}
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-8 pt-6 border-t border-gray-100 bg-gray-50/30">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-all duration-200 shadow-sm hover:shadow-md"
              data-testid="close-missing-terms"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}