interface EntityFooterProps {
  entities: string[];
  onEntityClick?: (entity: string) => void;
}

export default function EntityFooter({ entities, onEntityClick }: EntityFooterProps) {
  return (
    <div className="mt-12 pt-6 border-t border-border">
      <div className="flex flex-wrap gap-2">
        {entities.map((entity, index) => (
          <button 
            key={index}
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
            onClick={() => onEntityClick?.(entity)}
            data-testid={`entity-footer-${index}`}
          >
            {entity}
          </button>
        ))}
      </div>
    </div>
  );
}
