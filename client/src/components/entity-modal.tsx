import { X } from "lucide-react";

interface EntityModalProps {
  entity: string;
  isOpen: boolean;
  onClose: () => void;
}

function getEntityDetails(entityName: string) {
  const entityData: Record<string, any> = {
    "GUARANTEE": {
      meaning: "Contractual minimum monthly pay commitment for a pilot.",
      usedIn: [
        "Story 1: Initialize & daily pro-rata computed",
        "Story 2: Decremented on eligible reserve days (1/18th where applicable)", 
        "Story 3: Adjusted for vacation/sick/special statuses",
        "Story 5: Finalized with longevity and new-hire rules"
      ],
      relatedEntities: ["Pilot", "Bid Period", "Status Codes", "Longevity"],
      relatedExceptions: ["Exceeding Vacation Adj", "Negative Guarantee Prevention"],
      tableStructure: [
        { field: "guarantee_id", type: "IDENTIFIER", key: "PK", description: "Unique identifier for each guarantee record" },
        { field: "pilot_id", type: "IDENTIFIER", key: "FK", description: "Reference to the pilot this guarantee applies to" },
        { field: "bid_period", type: "TEXT", key: "", description: "The bidding period this guarantee covers (e.g., '2024-01')" },
        { field: "monthly_guarantee", type: "CURRENCY", key: "", description: "Base monthly guarantee amount in dollars" },
        { field: "current_balance", type: "CURRENCY", key: "", description: "Remaining guarantee balance after decrements" },
        { field: "status", type: "TEXT", key: "", description: "Current status (Active, Finalized, Adjusted)" },
        { field: "created_date", type: "DATE", key: "", description: "When this guarantee record was established" }
      ]
    },
    "PILOT": {
      meaning: "Individual pilot record with employment details and payroll history.",
      usedIn: [
        "Story 1: Pilot selection and record retrieval",
        "Story 2: Status validation and eligibility checks",
        "Story 4: Pay calculations and adjustments",
        "Story 6: Final payroll record updates"
      ],
      relatedEntities: ["Guarantee", "Rotation", "Bid Period", "Status Codes"],
      relatedExceptions: ["Missing Pilot Data", "Invalid Employee Status"],
      tableStructure: [
        { field: "pilot_id", type: "IDENTIFIER", key: "PK", description: "Unique identifier for each pilot" },
        { field: "employee_number", type: "TEXT", key: "", description: "Company employee identification number" },
        { field: "first_name", type: "TEXT", key: "", description: "Pilot's first name" },
        { field: "last_name", type: "TEXT", key: "", description: "Pilot's last name" },
        { field: "hire_date", type: "DATE", key: "", description: "Date pilot was hired by the company" },
        { field: "seniority_number", type: "NUMBER", key: "", description: "Pilot's position in company seniority list" },
        { field: "pilot_type", type: "TEXT", key: "", description: "Classification (Captain, First Officer, etc.)" },
        { field: "status", type: "TEXT", key: "", description: "Current employment status (Active, LOA, etc.)" }
      ]
    },
    "PILOT RECORD": {
      meaning: "Individual pilot record with employment details and payroll history.",
      usedIn: [
        "Story 1: Pilot selection and record retrieval",
        "Story 2: Status validation and eligibility checks", 
        "Story 4: Pay calculations and adjustments",
        "Story 6: Final payroll record updates"
      ],
      relatedEntities: ["Guarantee", "Rotation", "Bid Period", "Status Codes"],
      relatedExceptions: ["Missing Pilot Data", "Invalid Employee Status"],
      tableStructure: [
        { field: "pilot_id", type: "IDENTIFIER", key: "PK", description: "Unique identifier for each pilot" },
        { field: "employee_number", type: "TEXT", key: "", description: "Company employee identification number" },
        { field: "first_name", type: "TEXT", key: "", description: "Pilot's first name" },
        { field: "last_name", type: "TEXT", key: "", description: "Pilot's last name" },
        { field: "hire_date", type: "DATE", key: "", description: "Date pilot was hired by the company" },
        { field: "seniority_number", type: "NUMBER", key: "", description: "Pilot's position in company seniority list" },
        { field: "pilot_type", type: "TEXT", key: "", description: "Classification (Captain, First Officer, etc.)" },
        { field: "status", type: "TEXT", key: "", description: "Current employment status (Active, LOA, etc.)" }
      ]
    },
    "BID PERIOD": {
      meaning: "Monthly bidding cycle that defines pilot schedules and pay periods.",
      usedIn: [
        "Story 1: Period initialization and setup",
        "Story 3: Schedule assignments and rotations",
        "Story 4: Monthly pay calculations",
        "Story 5: Period close and finalization"
      ],
      relatedEntities: ["Pilot", "Guarantee", "Rotation", "Vacation Bank"],
      relatedExceptions: ["Bid Period Not Found", "Invalid Period Dates"],
      tableStructure: [
        { field: "bid_period_id", type: "IDENTIFIER", key: "PK", description: "Unique identifier for the bidding period" },
        { field: "period_name", type: "TEXT", key: "", description: "Human-readable period name (e.g., 'January 2024')" },
        { field: "start_date", type: "DATE", key: "", description: "First day of the bidding period" },
        { field: "end_date", type: "DATE", key: "", description: "Last day of the bidding period" },
        { field: "bid_open_date", type: "DATE", key: "", description: "When pilots can start submitting bids" },
        { field: "bid_close_date", type: "DATE", key: "", description: "Deadline for bid submissions" },
        { field: "status", type: "TEXT", key: "", description: "Period status (Open, Closed, Processing, Finalized)" }
      ]
    },
    "BID PERIOD CONFIG": {
      meaning: "Monthly bidding cycle that defines pilot schedules and pay periods.",
      usedIn: [
        "Story 1: Period initialization and setup",
        "Story 3: Schedule assignments and rotations", 
        "Story 4: Monthly pay calculations",
        "Story 5: Period close and finalization"
      ],
      relatedEntities: ["Pilot", "Guarantee", "Rotation", "Vacation Bank"],
      relatedExceptions: ["Bid Period Not Found", "Invalid Period Dates"]
    }
  };

  const key = entityName.toUpperCase();
  return entityData[key] || {
    meaning: `Business entity used in pilot payroll processing: ${entityName}`,
    usedIn: ["Used across multiple payroll stories and processes"],
    relatedEntities: ["Pilot", "Guarantee", "Bid Period"],
    relatedExceptions: ["Data validation errors", "Processing exceptions"],
    tableStructure: [
      { field: "id", type: "IDENTIFIER", key: "PK", description: "Unique identifier for this entity" },
      { field: "name", type: "TEXT", key: "", description: "Display name or label" },
      { field: "description", type: "TEXT", key: "", description: "Business description of the entity" },
      { field: "status", type: "TEXT", key: "", description: "Current status or state" },
      { field: "created_date", type: "DATE", key: "", description: "When this record was created" }
    ]
  };
}

export default function EntityModal({ entity, isOpen, onClose }: EntityModalProps) {
  if (!isOpen) return null;

  const details = getEntityDetails(entity);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-background border border-border rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
        <div className="border-b border-border p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-foreground">Entity: {entity.toUpperCase()}</h2>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-close-modal"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3 uppercase tracking-wide">What it means</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {details.meaning}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-foreground mb-3 uppercase tracking-wide">Where it's used (click to open)</h3>
            <div className="space-y-2">
              {details.usedIn.map((usage: string, index: number) => (
                <button
                  key={index}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors block text-left"
                  data-testid={`usage-${index}`}
                >
                  • {usage}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-foreground mb-3 uppercase tracking-wide">Related entities</h3>
            <div className="flex flex-wrap gap-2">
              {details.relatedEntities.map((relatedEntity: string, index: number) => (
                <button
                  key={index}
                  className="text-xs text-primary hover:underline bg-blue-50 px-2 py-1 rounded"
                  data-testid={`related-entity-${index}`}
                >
                  [{relatedEntity}]
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-foreground mb-3 uppercase tracking-wide">Related exceptions</h3>
            <div className="flex flex-wrap gap-2">
              {details.relatedExceptions.map((exception: string, index: number) => (
                <span
                  key={index}
                  className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded"
                >
                  [{exception}]
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-foreground mb-3 uppercase tracking-wide">Table Structure</h3>
            <div className="bg-muted/20 rounded-lg p-4">
              <div className="text-sm font-mono font-bold text-foreground mb-3">{entity.toUpperCase()}</div>
              <div className="space-y-2">
                {details.tableStructure.map((field: any, index: number) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-4 flex-1">
                      <span className="font-mono text-foreground min-w-[120px]">{field.field}</span>
                      <span className="text-muted-foreground min-w-[80px]">{field.type}</span>
                      {field.key && (
                        <span className="text-xs bg-primary/20 text-primary px-1 py-0.5 rounded font-medium">
                          {field.key}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-border/50">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Business-focused field descriptions designed for analyst understanding, not technical implementation.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <button className="text-sm text-primary hover:underline">
              [Show end-to-end trace for {entity} this Bid Period]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}