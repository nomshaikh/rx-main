import { 
  type Capability, 
  type InsertCapability,
  type ProcessFlow,
  type InsertProcessFlow,
  type Story,
  type InsertStory,
  type Entity,
  type InsertEntity,
  type TraceabilityMatrix,
  type InsertTraceability
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Capabilities
  getCapabilities(): Promise<Capability[]>;
  getCapability(id: string): Promise<Capability | undefined>;
  createCapability(capability: InsertCapability): Promise<Capability>;

  // Process Flows
  getProcessFlows(): Promise<ProcessFlow[]>;
  getProcessFlowsByCapability(capabilityId: string): Promise<ProcessFlow[]>;
  getProcessFlow(id: string): Promise<ProcessFlow | undefined>;
  createProcessFlow(processFlow: InsertProcessFlow): Promise<ProcessFlow>;

  // Stories
  getStories(): Promise<Story[]>;
  getStoriesByProcessFlow(processFlowId: string): Promise<Story[]>;
  getStory(id: string): Promise<Story | undefined>;
  createStory(story: InsertStory): Promise<Story>;

  // Entities
  getEntities(): Promise<Entity[]>;
  getEntity(id: string): Promise<Entity | undefined>;
  createEntity(entity: InsertEntity): Promise<Entity>;

  // Traceability
  getTraceabilityMatrix(): Promise<TraceabilityMatrix[]>;
  getTraceabilityByStory(storyId: string): Promise<TraceabilityMatrix[]>;
  createTraceability(traceability: InsertTraceability): Promise<TraceabilityMatrix>;
}

export class MemStorage implements IStorage {
  private capabilities: Map<string, Capability>;
  private processFlows: Map<string, ProcessFlow>;
  private stories: Map<string, Story>;
  private entities: Map<string, Entity>;
  private traceabilityMatrix: Map<string, TraceabilityMatrix>;

  constructor() {
    this.capabilities = new Map();
    this.processFlows = new Map();
    this.stories = new Map();
    this.entities = new Map();
    this.traceabilityMatrix = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed Entities
    const entities = [
      { name: "Pilot", description: "Pilot information and status", type: "core" },
      { name: "Bid Period", description: "Monthly bidding period", type: "core" },
      { name: "Guarantee", description: "Monthly guarantee calculations", type: "core" },
      { name: "Rotation", description: "Pilot rotation assignments", type: "core" },
      { name: "Vacation Bank", description: "Vacation time tracking", type: "core" },
      { name: "Status Codes", description: "Duty status codes", type: "reference" },
      { name: "Longevity", description: "Pilot longevity adjustments", type: "core" },
      { name: "ULC Group", description: "Union Labor Contract groups", type: "reference" },
      { name: "Daily Schedule", description: "Daily flight schedule", type: "core" },
    ];

    entities.forEach(entity => {
      const id = randomUUID();
      this.entities.set(id, { ...entity, id });
    });

    // Seed Capabilities
    const capability1Id = randomUUID();
    const capability2Id = randomUUID();
    
    this.capabilities.set(capability1Id, {
      id: capability1Id,
      name: "Run Pilot Payroll",
      description: "Comprehensive payroll processing system for pilot compensation including time calculation, pay rates, and regulatory compliance. Handles monthly payroll cycles, advance payments, and integration with flight operations data. Ensures accurate compensation based on union contracts and federal aviation regulations.",
      subCapabilities: ["Advance Payroll", "Bid Period Close", "New Hire & Longevity"]
    });

    this.capabilities.set(capability2Id, {
      id: capability2Id,
      name: "Audit & Dispute Mgmt",
      description: "Audit and dispute management capabilities",
      subCapabilities: ["Pay Statement View", "Dispute Workflow"]
    });

    const capability3Id = randomUUID();
    const capability4Id = randomUUID();
    const capability5Id = randomUUID();
    
    this.capabilities.set(capability3Id, {
      id: capability3Id,
      name: "Flight Operations",
      description: "Manage flight schedules and crew assignments",
      subCapabilities: ["Schedule Management", "Crew Assignments", "Route Planning"]
    });

    this.capabilities.set(capability4Id, {
      id: capability4Id,
      name: "Compliance Monitoring",
      description: "Track regulatory compliance and certifications",
      subCapabilities: ["Cert Tracking", "Regulatory Audits", "Training Records"]
    });

    this.capabilities.set(capability5Id, {
      id: capability5Id,
      name: "Benefits Administration",
      description: "Manage pilot benefits and vacation tracking",
      subCapabilities: ["Health Benefits", "Vacation Management", "Retirement Planning"]
    });

    // Seed Process Flows
    const processFlows = [
      {
        name: "Calculate Monthly Pilot Time Data & Payroll",
        description: "Prepares monthly guarantee and credit calculations for all pilots, including reserve/ULC/new-hire rules, rotations, leave adjustments, and final pay validations.",
        type: "Screen",
        capabilityId: capability1Id,
        features: ["Initial Calculations", "Time Adjustments", "Guarantee Finalization", "Error Handling"]
      },
      {
        name: "Calculate Yearly Pilot Records",
        description: "Annual pilot record calculations",
        type: "Batch",
        capabilityId: capability1Id,
        features: ["Annual Summary", "Records Archive", "Tax Reporting"]
      },
      {
        name: "Manage New Hire & Longevity Adjustments",
        description: "Handle new hire and longevity processing",
        type: "Event",
        capabilityId: capability1Id,
        features: ["New Hire Setup", "Longevity Updates"]
      },
      {
        name: "Apply Reserve Guarantee / ULC Adjustments",
        description: "Process reserve guarantee adjustments",
        type: "Screen",
        capabilityId: capability1Id,
        features: ["Reserve Rules", "ULC Processing", "Guarantee Validation"]
      },
      {
        name: "Vacation & Sick Leave Adjustments",
        description: "Process vacation and sick leave",
        type: "Batch",
        capabilityId: capability1Id,
        features: ["Leave Processing", "Bank Updates", "Status Tracking", "Accrual Rules", "Manager Approval"]
      }
    ];

    processFlows.forEach(flow => {
      const id = randomUUID();
      this.processFlows.set(id, { ...flow, id });
    });

    // Seed Stories
    const firstProcessFlowId = Array.from(this.processFlows.values())[0].id;
    const stories = [
      {
        name: "Story 1: Initialize & Calculate Pro-Rata Reserve Guarantee",
        description: "Sets up monthly reserve guarantee calculations based on pilot status and bid period parameters.",
        businessPurpose: "Initialize reserve guarantee calculations for monthly processing",
        inputs: ["Pilot", "Bid Period", "Guarantee"],
        outputs: ["Initial Guarantee Calculation"],
        rules: ["Calculate pro-rata based on bid period", "Apply reserve status rules"],
        boundaries: ["Must validate pilot eligibility", "Cannot exceed maximum guarantee"],
        entities: ["Pilot", "Bid Period", "Guarantee"],
        downstream: "Feeds into Story 2",
        featureId: "Initial Calculations",
        processFlowId: firstProcessFlowId
      },
      {
        name: "Story 2: Daily Schedule Decrements",
        description: "Reduces reserve guarantee as pilots fly eligible duty days with proper status code handling.",
        businessPurpose: "Reduce reserve guarantee as pilots fly eligible duty days",
        inputs: ["Pilot", "Bid Period", "Daily Schedule", "Guarantee"],
        outputs: ["Updated Guarantee Balance", "Decrement Log"],
        rules: [
          "For each reserve duty day, decrement guarantee by 1/N of monthly value",
          "Lineholders do not decrement guarantee; rules differ by rotation type",
          "Adjust for special status codes (VAC, SICK, MIL)"
        ],
        boundaries: [
          "Cannot decrement below minimum monthly floor",
          "Must log decrements with reason codes"
        ],
        entities: ["Pilot", "Bid Period", "Guarantee", "Rotation", "Status Codes"],
        downstream: "Feeds Story 3 (Vacation / Sick Adjustments)",
        featureId: "Initial Calculations",
        processFlowId: firstProcessFlowId
      },
      {
        name: "Story 3: Vacation / Sick Adjustments",
        description: "Processes leave adjustments and vacation bank updates for accurate pay calculations.",
        businessPurpose: "Process vacation and sick leave adjustments",
        inputs: ["Pilot", "Vacation Bank", "Status Codes"],
        outputs: ["Updated Vacation Bank", "Leave Adjustments"],
        rules: ["Apply vacation bank deductions", "Handle sick leave calculations"],
        boundaries: ["Cannot exceed available vacation balance"],
        entities: ["Pilot", "Guarantee", "Status Codes", "Vacation Bank"],
        downstream: "Feeds into final calculations",
        featureId: "Time Adjustments",
        processFlowId: firstProcessFlowId
      },
      {
        name: "Story 4: Status Code Overrides",
        description: "Handles special status codes that modify standard guarantee calculation rules.",
        businessPurpose: "Apply status code modifications to guarantee calculations",
        inputs: ["Pilot", "Bid Period", "Status Codes"],
        outputs: ["Modified Guarantee Rules"],
        rules: ["Override standard calculations for special codes"],
        boundaries: ["Must maintain audit trail of overrides"],
        entities: ["Pilot", "Bid Period", "Rotation"],
        downstream: "Affects guarantee calculations",
        featureId: "Time Adjustments",
        processFlowId: firstProcessFlowId
      },
      {
        name: "Story 5: Apply Longevity & New-Hire Rules",
        description: "Applies longevity adjustments and new-hire specific calculation rules.",
        businessPurpose: "Apply longevity and new-hire adjustments",
        inputs: ["Pilot", "Longevity", "Bid Period"],
        outputs: ["Longevity Adjustments"],
        rules: ["Apply longevity multipliers", "Handle new-hire exceptions"],
        boundaries: ["Must validate longevity eligibility"],
        entities: ["Pilot", "Bid Period", "Guarantee", "Longevity"],
        downstream: "Feeds final guarantee calculation",
        featureId: "Guarantee Finalization",
        processFlowId: firstProcessFlowId
      },
      {
        name: "Story 6: Adjust Line Guarantees by Rotation Type",
        description: "Modifies guarantees based on specific rotation type requirements and rules.",
        businessPurpose: "Adjust guarantees based on rotation requirements",
        inputs: ["Pilot", "Rotation", "Guarantee"],
        outputs: ["Rotation-Adjusted Guarantees"],
        rules: ["Apply rotation-specific adjustments"],
        boundaries: ["Must maintain rotation integrity"],
        entities: ["Pilot", "Bid Period", "Guarantee", "Rotation"],
        downstream: "Feeds final calculations",
        featureId: "Guarantee Finalization",
        processFlowId: firstProcessFlowId
      },
      {
        name: "Story 7: Exception Handling (Negative Pro-Rata Prevention)",
        description: "Prevents and handles cases where guarantee calculations would result in negative values.",
        businessPurpose: "Prevent negative guarantee calculations",
        inputs: ["Pilot", "Guarantee Calculations"],
        outputs: ["Exception Reports", "Corrected Guarantees"],
        rules: ["Prevent negative guarantees", "Generate exception reports"],
        boundaries: ["Must maintain minimum guarantee floors"],
        entities: ["Pilot", "Bid Period", "Guarantee", "Status Codes"],
        downstream: "Ensures data integrity",
        featureId: "Error Handling",
        processFlowId: firstProcessFlowId
      },
      {
        name: "Story 8: Finalize Guarantee & Initialize Pay Statements",
        description: "Completes guarantee calculations and prepares initial pay statement data.",
        businessPurpose: "Finalize guarantees and prepare pay statements",
        inputs: ["All Previous Calculations"],
        outputs: ["Final Guarantees", "Initial Pay Statements"],
        rules: ["Finalize all calculations", "Prepare for payroll"],
        boundaries: ["Must validate all calculations"],
        entities: ["Pilot", "Bid Period", "Guarantee"],
        downstream: "Feeds payroll system",
        featureId: "Error Handling",
        processFlowId: firstProcessFlowId
      }
    ];

    stories.forEach((story, index) => {
      // Use deterministic UUIDs based on story index to prevent 404s on server restart
      const id = `story-${index + 1}-${story.name.replace(/[^a-zA-Z0-9]/g, '').substring(0, 10)}`;
      this.stories.set(id, { ...story, id });
    });

    // Seed Traceability Matrix
    const storyIds = Array.from(this.stories.keys());
    const entityNames = ["Pilot", "Bid Period", "Guarantee", "Rotation", "Status Codes", "Vacation Bank", "Longevity"];
    const entityMap = new Map();
    
    Array.from(this.entities.values()).forEach(entity => {
      entityMap.set(entity.name, entity.id);
    });

    // Create traceability relationships based on the matrix from the ASCII art
    const relationships = [
      { storyIndex: 0, entities: ["Pilot", "Bid Period", "Guarantee"] },
      { storyIndex: 1, entities: ["Pilot", "Bid Period", "Guarantee", "Rotation", "Status Codes"] },
      { storyIndex: 2, entities: ["Pilot", "Guarantee", "Status Codes", "Vacation Bank"] },
      { storyIndex: 3, entities: ["Pilot", "Bid Period", "Rotation"] },
      { storyIndex: 4, entities: ["Pilot", "Bid Period", "Guarantee", "Longevity"] },
      { storyIndex: 5, entities: ["Pilot", "Bid Period", "Guarantee", "Rotation"] },
      { storyIndex: 6, entities: ["Pilot", "Bid Period", "Guarantee", "Status Codes"] },
      { storyIndex: 7, entities: ["Pilot", "Bid Period", "Guarantee"] }
    ];

    relationships.forEach(({ storyIndex, entities }) => {
      if (storyIds[storyIndex]) {
        entities.forEach(entityName => {
          const entityId = entityMap.get(entityName);
          if (entityId) {
            const id = randomUUID();
            this.traceabilityMatrix.set(id, {
              id,
              storyId: storyIds[storyIndex],
              entityId,
              relationship: "uses"
            });
          }
        });
      }
    });
  }

  async getCapabilities(): Promise<Capability[]> {
    return Array.from(this.capabilities.values());
  }

  async getCapability(id: string): Promise<Capability | undefined> {
    return this.capabilities.get(id);
  }

  async createCapability(capability: InsertCapability): Promise<Capability> {
    const id = randomUUID();
    const newCapability: Capability = { ...capability, id };
    this.capabilities.set(id, newCapability);
    return newCapability;
  }

  async getProcessFlows(): Promise<ProcessFlow[]> {
    return Array.from(this.processFlows.values());
  }

  async getProcessFlowsByCapability(capabilityId: string): Promise<ProcessFlow[]> {
    return Array.from(this.processFlows.values()).filter(
      flow => flow.capabilityId === capabilityId
    );
  }

  async getProcessFlow(id: string): Promise<ProcessFlow | undefined> {
    return this.processFlows.get(id);
  }

  async createProcessFlow(processFlow: InsertProcessFlow): Promise<ProcessFlow> {
    const id = randomUUID();
    const newProcessFlow: ProcessFlow = { ...processFlow, id };
    this.processFlows.set(id, newProcessFlow);
    return newProcessFlow;
  }

  async getStories(): Promise<Story[]> {
    return Array.from(this.stories.values());
  }

  async getStoriesByProcessFlow(processFlowId: string): Promise<Story[]> {
    return Array.from(this.stories.values()).filter(
      story => story.processFlowId === processFlowId
    );
  }

  async getStory(id: string): Promise<Story | undefined> {
    return this.stories.get(id);
  }

  async createStory(story: InsertStory): Promise<Story> {
    const id = randomUUID();
    const newStory: Story = { ...story, id };
    this.stories.set(id, newStory);
    return newStory;
  }

  async getEntities(): Promise<Entity[]> {
    return Array.from(this.entities.values());
  }

  async getEntity(id: string): Promise<Entity | undefined> {
    return this.entities.get(id);
  }

  async createEntity(entity: InsertEntity): Promise<Entity> {
    const id = randomUUID();
    const newEntity: Entity = { ...entity, id };
    this.entities.set(id, newEntity);
    return newEntity;
  }

  async getTraceabilityMatrix(): Promise<TraceabilityMatrix[]> {
    return Array.from(this.traceabilityMatrix.values());
  }

  async getTraceabilityByStory(storyId: string): Promise<TraceabilityMatrix[]> {
    return Array.from(this.traceabilityMatrix.values()).filter(
      trace => trace.storyId === storyId
    );
  }

  async createTraceability(traceability: InsertTraceability): Promise<TraceabilityMatrix> {
    const id = randomUUID();
    const newTraceability: TraceabilityMatrix = { ...traceability, id };
    this.traceabilityMatrix.set(id, newTraceability);
    return newTraceability;
  }
}

export const storage = new MemStorage();
