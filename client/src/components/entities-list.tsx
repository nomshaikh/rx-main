import { useQuery } from "@tanstack/react-query";
import { Database, User, Calendar, Clock, MapPin, Settings, FileText, Target, Network } from "lucide-react";
import type { Entity, Story, TraceabilityMatrix } from "@shared/schema";

interface EntitiesListProps {
  onEntityClick: (entity: string) => void;
}

export default function EntitiesList({ onEntityClick }: EntitiesListProps) {
  const { data: entities } = useQuery<Entity[]>({
    queryKey: ["/api/entities"],
  });

  const { data: stories } = useQuery<Story[]>({
    queryKey: ["/api/stories"],
  });

  const { data: traceability } = useQuery<TraceabilityMatrix[]>({
    queryKey: ["/api/traceability"],
  });

  // Calculate connectivity counts for each entity
  const getEntityConnectionCount = (entityId: string) => {
    return traceability?.filter(t => t.entityId === entityId).length || 0;
  };

  // Get entity usage in stories
  const getEntityStoryUsage = (entityName: string) => {
    return stories?.filter(story => 
      story.entities?.some(entity => entity.toLowerCase().includes(entityName.toLowerCase())) ||
      story.inputs?.some(input => input.toLowerCase().includes(entityName.toLowerCase())) ||
      story.outputs?.some(output => output.toLowerCase().includes(entityName.toLowerCase()))
    ).length || 0;
  };

  const isLoading = !entities || !stories || !traceability;

  if (isLoading) {
    return (
      <section className="mb-12">
        <div className="h-8 bg-muted rounded mb-8 w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-card p-4 rounded-lg animate-pulse">
              <div className="h-5 bg-muted rounded mb-2"></div>
              <div className="h-4 bg-muted rounded mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Group entities by type for better organization
  const coreEntities = entities?.filter(e => 
    ["Pilot", "Guarantee", "Bid Period"].some(core => e.name.includes(core))
  ) || [];
  
  const scheduleEntities = entities?.filter(e => 
    ["Rotation", "Status", "Vacation", "Longevity"].some(schedule => e.name.includes(schedule))
  ) || [];
  
  const otherEntities = entities?.filter(e => 
    !coreEntities.some(core => core.id === e.id) && 
    !scheduleEntities.some(schedule => schedule.id === e.id)
  ) || [];

  const getEntityIcon = (entityName: string) => {
    if (entityName.includes('Pilot')) return User;
    if (entityName.includes('Guarantee')) return Target;
    if (entityName.includes('Period')) return Calendar;
    if (entityName.includes('Rotation')) return Clock;
    if (entityName.includes('Status')) return Settings;
    if (entityName.includes('Vacation')) return MapPin;
    return Database;
  };

  const renderEntityGroup = (title: string, groupEntities: Entity[]) => (
    <div className="mb-8">
      <h3 className="text-sm font-medium text-foreground mb-4 uppercase tracking-wide">{title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groupEntities.map((entity) => {
          const connectionCount = getEntityConnectionCount(entity.id);
          const storyUsage = getEntityStoryUsage(entity.name);
          const totalConnections = connectionCount + storyUsage;
          
          return (
            <div 
              key={entity.id}
              className="bg-card p-4 rounded-lg cursor-pointer hover:bg-muted/20 hover:shadow-md transition-all duration-200 shadow-sm border border-border/50"
              onClick={() => onEntityClick(entity.name)}
              data-testid={`entity-card-${entity.id}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  {(() => {
                    const IconComponent = getEntityIcon(entity.name);
                    return <IconComponent className="w-4 h-4 text-primary" />;
                  })()}
                  <h4 className="text-sm font-medium text-foreground">{entity.name}</h4>
                </div>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                  {totalConnections} connections
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {entity.description || `${entity.name} entity used across pilot payroll processes`}
              </p>
              <div className="mt-3 flex items-center text-xs text-muted-foreground">
                <span>Used in {storyUsage} stories</span>
                {connectionCount > 0 && (
                  <>
                    <span className="mx-2">•</span>
                    <span>{connectionCount} direct links</span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <section className="mb-12">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-xl font-medium text-foreground mb-3">System Entities</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Business objects and data entities used throughout the pilot payroll system, organized by functional area with connectivity metrics.
          </p>
        </div>
        <button className="px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10 border border-primary/30 rounded-md transition-colors">
          ERD - Entity Relationship Diagrams
        </button>
      </div>

      {renderEntityGroup("Core Payroll Entities", coreEntities)}
      {renderEntityGroup("Schedule & Status Entities", scheduleEntities)}
      {otherEntities.length > 0 && renderEntityGroup("Supporting Entities", otherEntities)}
      
      <div className="mt-8 pt-6 border-t border-border">
        <p className="text-xs text-muted-foreground">
          Click any entity to view detailed information, usage patterns, and relationships within the system.
        </p>
      </div>
    </section>
  );
}