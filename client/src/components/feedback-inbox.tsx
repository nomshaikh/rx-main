import { useState } from "react";
import { Inbox, Filter, Clock, CheckCircle, AlertCircle, MessageSquare, User, Calendar } from "lucide-react";
import type { Annotation, FeedbackStatus } from "./annotation-system";

interface FeedbackInboxProps {
  annotations: Annotation[];
  onUpdateAnnotation: (id: string, updates: Partial<Annotation>) => void;
  onNavigateToAnnotation: (annotationId: string) => void;
}

export default function FeedbackInbox({ 
  annotations, 
  onUpdateAnnotation, 
  onNavigateToAnnotation 
}: FeedbackInboxProps) {
  const [filter, setFilter] = useState<FeedbackStatus | "all">("all");
  const [sortBy, setSortBy] = useState<"date" | "status" | "author">("date");

  const filteredAnnotations = annotations.filter(annotation => 
    filter === "all" || annotation.status === filter
  );

  const sortedAnnotations = [...filteredAnnotations].sort((a, b) => {
    switch (sortBy) {
      case "date":
        return b.timestamp.getTime() - a.timestamp.getTime();
      case "status":
        const statusOrder = { "open": 0, "under_review": 1, "resolved": 2 };
        return statusOrder[a.status] - statusOrder[b.status];
      case "author":
        return a.author.localeCompare(b.author);
      default:
        return 0;
    }
  });

  const getStatusIcon = (status: FeedbackStatus) => {
    switch (status) {
      case "open":
        return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case "under_review":
        return <Clock className="w-4 h-4 text-blue-500" />;
      case "resolved":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getStatusColor = (status: FeedbackStatus) => {
    switch (status) {
      case "open":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "under_review":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "resolved":
        return "bg-green-50 text-green-700 border-green-200";
    }
  };

  const getStatusText = (status: FeedbackStatus) => {
    switch (status) {
      case "open":
        return "Open";
      case "under_review":
        return "Under Review";
      case "resolved":
        return "Resolved";
    }
  };

  const getStatusCounts = () => {
    return {
      all: annotations.length,
      open: annotations.filter(a => a.status === "open").length,
      under_review: annotations.filter(a => a.status === "under_review").length,
      resolved: annotations.filter(a => a.status === "resolved").length
    };
  };

  const counts = getStatusCounts();

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div className="flex items-center space-x-2">
          <Inbox className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-medium text-foreground">Feedback Inbox</h2>
          <span className="text-sm text-muted-foreground">({counts.all} total)</span>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-border bg-muted/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filter by Status:</span>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "date" | "status" | "author")}
            className="text-xs border border-border rounded px-2 py-1"
          >
            <option value="date">Sort by Date</option>
            <option value="status">Sort by Status</option>
            <option value="author">Sort by Author</option>
          </select>
        </div>

        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`p-3 rounded-lg text-center transition-colors ${
              filter === "all" 
                ? "bg-primary text-primary-foreground" 
                : "bg-background hover:bg-muted"
            }`}
          >
            <div className="text-sm font-medium">All</div>
            <div className="text-xs opacity-75">{counts.all}</div>
          </button>
          <button
            onClick={() => setFilter("open")}
            className={`p-3 rounded-lg text-center transition-colors ${
              filter === "open" 
                ? "bg-orange-500 text-white" 
                : "bg-background hover:bg-muted"
            }`}
          >
            <div className="text-sm font-medium">Open</div>
            <div className="text-xs opacity-75">{counts.open}</div>
          </button>
          <button
            onClick={() => setFilter("under_review")}
            className={`p-3 rounded-lg text-center transition-colors ${
              filter === "under_review" 
                ? "bg-blue-500 text-white" 
                : "bg-background hover:bg-muted"
            }`}
          >
            <div className="text-sm font-medium">Review</div>
            <div className="text-xs opacity-75">{counts.under_review}</div>
          </button>
          <button
            onClick={() => setFilter("resolved")}
            className={`p-3 rounded-lg text-center transition-colors ${
              filter === "resolved" 
                ? "bg-green-500 text-white" 
                : "bg-background hover:bg-muted"
            }`}
          >
            <div className="text-sm font-medium">Resolved</div>
            <div className="text-xs opacity-75">{counts.resolved}</div>
          </button>
        </div>
      </div>

      {/* Feedback List */}
      <div className="flex-1 overflow-y-auto">
        {sortedAnnotations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-sm">No feedback items found</p>
            <p className="text-xs mt-1">
              {filter === "all" ? "Start by highlighting text and adding feedback" : `No ${filter.replace('_', ' ')} items`}
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {sortedAnnotations.map((annotation) => (
              <div
                key={annotation.id}
                className="bg-card p-4 rounded-lg border border-border hover:shadow-md transition-all duration-200 cursor-pointer"
                onClick={() => onNavigateToAnnotation(annotation.id)}
                data-testid={`feedback-item-${annotation.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(annotation.status)}
                    <span className={`text-xs px-2 py-1 rounded-full border ${getStatusColor(annotation.status)}`}>
                      {getStatusText(annotation.status)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    <span>{annotation.timestamp.toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Selected Text */}
                <div className="bg-muted p-3 rounded-md mb-3">
                  <p className="text-xs text-muted-foreground mb-1">Selected Text:</p>
                  <p className="text-sm font-medium line-clamp-2">"{annotation.selectedText}"</p>
                </div>

                {/* Feedback Content */}
                <div className="mb-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{annotation.author}</span>
                  </div>
                  <p className="text-sm text-foreground line-clamp-3">{annotation.text}</p>
                </div>

                {/* Replies Count */}
                {annotation.replies.length > 0 && (
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <MessageSquare className="w-3 h-3" />
                    <span>{annotation.replies.length} replies</span>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="mt-4 pt-3 border-t border-border flex justify-between items-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigateToAnnotation(annotation.id);
                    }}
                    className="text-xs text-primary hover:underline"
                  >
                    View in Context
                  </button>
                  <select
                    value={annotation.status}
                    onChange={(e) => {
                      e.stopPropagation();
                      onUpdateAnnotation(annotation.id, {
                        status: e.target.value as FeedbackStatus
                      });
                    }}
                    className="text-xs border border-border rounded px-2 py-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <option value="open">Open</option>
                    <option value="under_review">Under Review</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}