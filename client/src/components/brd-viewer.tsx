import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import mermaid from "mermaid";
import rehypeRaw from "rehype-raw";

// Sample Process Design Document (PDD) content with Mermaid diagram
const brdContent = `# Business Requirements Document

## 4.2 Description
- **Purpose:** Calculate advance payment amounts for pilots using either pay rate lookup or formula, adjusting percentages and enforcing rules.
- **Performed By:** Payroll System
- **Trigger:** Payroll run for eligible pilots
- **Outcome:** Accurate advance payments, compliance with longevity and percentage adjustment rules, and reliable payroll reporting

---

## 5. Process Flow Visualization

### 5.1 Narrative Snapshot

**Trigger:**
- Initiated during payroll processing for eligible pilots.

**Input:**
- Pilot number
- Longevity index
- Bid period ID
- Composite pay rate

**Transformation:**
- For regular periods → Lookup pay rate from PILOT-PAY-RATES table based on longevity
- For bid period 17047 → Apply formula: Advance = 2040 × COMPOSITE-PAY-RATE
- Adjust advance percentage based on defined ranges (0%, 25%, 50%, 75%, or 0% + $100)
- Cap longevity index at 12 and increment by 1 if anniversary falls within bid period

**Output:**
- Calculated advance payment per pilot
- Adjustment percentage applied

### 5.3 Functional Diagram

\`\`\`mermaid
flowchart TD
    A[Start Payroll Cycle] --> B[Check Bid Period]
    B -->|Regular| C[Lookup Advance in PILOT-PAY-RATES by Longevity]
    B -->|Bid 17047| D[Calculate Advance = 2040 × Composite Pay Rate]
    C --> E[Adjust Advance %]
    D --> E
    E --> F{Advance Week % Range}
    F -->|≤12.5%| G[Set 0%]
    F -->|12.5–37.5%| H[Set 25%]
    F -->|37.5–62.5%| I[Set 50%]
    F -->|62.5–87.5%| J[Set 75%]
    F -->|>87.5%| K[Set 0% + Add $100]
    G --> L[Cap Longevity at 12]
    H --> L
    I --> L
    J --> L
    K --> L
    L --> M[Check Anniversary within Bid Period]
    M --> N[Increment Longevity if Eligible]
    N --> O{Advance ≤ 0?}
    O -->|Yes| P[Skip Processing]
    O -->|No| Q[Record Advance for Reporting]
    Q --> R[End Payroll Cycle]
\`\`\`
`;

interface MermaidDiagramProps {
  chart: string;
  id: string;
}

function MermaidDiagram({ chart, id }: MermaidDiagramProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      mermaid.initialize({
        startOnLoad: true,
        theme: 'default',
        themeVariables: {
          background: '#ffffff',
          mainBkg: '#ffffff',
          primaryColor: '#fef3c7',
          primaryTextColor: '#374151',
          primaryBorderColor: '#d1d5db',
          lineColor: '#6b7280',
          secondaryColor: '#ddd6fe',
          tertiaryColor: '#fce7f3',
          quaternaryColor: '#d1fae5',
          // Flowchart specific colors
          cScale0: '#fef3c7',
          cScale1: '#ddd6fe', 
          cScale2: '#fce7f3',
          cScale3: '#d1fae5',
          cScale4: '#fed7d7',
          cScale5: '#bee3f8',
          cScale6: '#e6fffa',
          cScale7: '#faf5ff',
          // Node colors
          c0: '#fef3c7',
          c1: '#ddd6fe', 
          c2: '#fce7f3',
          c3: '#d1fae5',
          c4: '#fed7d7',
          c5: '#bee3f8',
          c6: '#e6fffa',
          c7: '#faf5ff'
        },
        flowchart: {
          nodeSpacing: 20,
          rankSpacing: 30,
          curve: 'basis',
          htmlLabels: true
        }
      });

      mermaid.render(id, chart).then((result) => {
        if (ref.current) {
          ref.current.innerHTML = result.svg;
        }
      });
    }
  }, [chart, id]);

  return <div ref={ref} className="mermaid-diagram flex justify-center my-6 bg-white p-4 rounded-lg" />;
}

export default function PDDViewer() {
  const components = {
    code({ node, inline, className, children, ...props }: any) {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';

      if (language === 'mermaid') {
        const chart = String(children).replace(/\n$/, '');
        return <MermaidDiagram chart={chart} id={`mermaid-${Math.random().toString(36).substr(2, 9)}`} />;
      }

      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
    h1: ({ children }: any) => (
      <h1 className="text-2xl font-bold text-foreground mb-6 pb-3 border-b border-border">
        {children}
      </h1>
    ),
    h2: ({ children }: any) => (
      <h2 className="text-xl font-semibold text-foreground mb-4 mt-8">
        {children}
      </h2>
    ),
    h3: ({ children }: any) => (
      <h3 className="text-lg font-medium text-foreground mb-3 mt-6">
        {children}
      </h3>
    ),
    p: ({ children }: any) => (
      <p className="text-sm text-foreground leading-relaxed mb-4">
        {children}
      </p>
    ),
    ul: ({ children }: any) => (
      <ul className="list-disc pl-6 mb-4 space-y-1">
        {children}
      </ul>
    ),
    li: ({ children }: any) => (
      <li className="text-sm text-foreground leading-relaxed">
        {children}
      </li>
    ),
    strong: ({ children }: any) => (
      <strong className="font-semibold text-foreground">
        {children}
      </strong>
    ),
    hr: () => (
      <hr className="border-border my-8" />
    ),
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-blue-200 pl-4 italic text-muted-foreground my-4">
        {children}
      </blockquote>
    )
  };

  return (
    <div className="bg-card p-6 rounded-lg border border-border max-h-[80vh] overflow-y-auto">
      <div className="prose prose-sm max-w-none">
        <ReactMarkdown 
          rehypePlugins={[rehypeRaw]}
          components={components}
        >
          {brdContent}
        </ReactMarkdown>
      </div>
    </div>
  );
}