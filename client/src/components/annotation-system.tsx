import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Clock, CheckCircle, AlertCircle } from "lucide-react";

export type FeedbackStatus = "open" | "under_review" | "resolved";

export interface Annotation {
  id: string;
  text: string;
  selectedText: string;
  position: { x: number; y: number };
  status: FeedbackStatus;
  author: string;
  timestamp: Date;
  replies: AnnotationReply[];
}

export interface AnnotationReply {
  id: string;
  text: string;
  author: string;
  timestamp: Date;
}

interface AnnotationSystemProps {
  annotations: Annotation[];
  onAddAnnotation: (annotation: Omit<Annotation, "id" | "timestamp" | "replies">) => void;
  onUpdateAnnotation: (id: string, updates: Partial<Annotation>) => void;
  onDeleteAnnotation: (id: string) => void;
  onAddReply: (annotationId: string, reply: Omit<AnnotationReply, "id" | "timestamp">) => void;
}

export default function AnnotationSystem({
  annotations,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onAddReply
}: AnnotationSystemProps) {
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    selectedText: string;
  } | null>(null);
  const [activeAnnotation, setActiveAnnotation] = useState<string | null>(null);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const handleTextSelection = (e: MouseEvent) => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      e.preventDefault();
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        selectedText: selection.toString()
      });
    }
  };

  const handleAddFeedback = () => {
    if (!contextMenu) return;
    
    setShowCommentForm(true);
  };

  const handleSubmitComment = () => {
    if (!commentText.trim() || !contextMenu) return;

    onAddAnnotation({
      text: commentText,
      selectedText: contextMenu.selectedText,
      position: { x: contextMenu.x, y: contextMenu.y },
      status: "open",
      author: "Business Analyst" // In real app, get from auth
    });

    setCommentText("");
    setShowCommentForm(false);
    setContextMenu(null);
  };

  const handleSubmitReply = (annotationId: string) => {
    if (!replyText.trim()) return;

    onAddReply(annotationId, {
      text: replyText,
      author: "Subject Matter Expert"
    });

    setReplyText("");
    setReplyingTo(null);
  };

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
        return "border-orange-500 bg-orange-50";
      case "under_review":
        return "border-blue-500 bg-blue-50";
      case "resolved":
        return "border-green-500 bg-green-50";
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

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      // Handle right-click for context menu
      if (e.button === 2) {
        const selection = window.getSelection();
        if (selection && selection.toString().trim()) {
          handleTextSelection(e);
        }
      } else {
        // Close context menu on left-click
        setContextMenu(null);
        setShowCommentForm(false);
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      const selection = window.getSelection();
      if (selection && selection.toString().trim()) {
        handleTextSelection(e);
      }
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("contextmenu", handleContextMenu);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("contextmenu", handleContextMenu);
    };
  }, []);

  return (
    <>
      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed bg-card border border-border rounded-lg shadow-lg p-2 z-50"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            onClick={handleAddFeedback}
            className="flex items-center space-x-2 px-3 py-2 text-sm hover:bg-muted rounded-md w-full text-left"
            data-testid="button-add-feedback"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Add Feedback</span>
          </button>
        </div>
      )}

      {/* Comment Form Modal */}
      {showCommentForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg w-96 border border-border">
            <h3 className="text-lg font-medium mb-4">Add Feedback</h3>
            <div className="bg-muted p-3 rounded-md mb-4">
              <p className="text-sm text-muted-foreground">Selected text:</p>
              <p className="text-sm font-medium">"{contextMenu?.selectedText}"</p>
            </div>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Enter your feedback..."
              className="w-full p-3 border border-border rounded-md text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-primary/50"
              data-testid="textarea-comment"
            />
            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={() => {
                  setShowCommentForm(false);
                  setContextMenu(null);
                  setCommentText("");
                }}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitComment}
                className="px-4 py-2 bg-primary text-primary-foreground text-sm rounded-md hover:bg-primary/90"
                data-testid="button-submit-comment"
              >
                Add Feedback
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Annotation Markers */}
      {annotations.map((annotation) => (
        <div key={annotation.id}>
          {/* Floating annotation marker */}
          <div
            className={`fixed w-6 h-6 rounded-full cursor-pointer z-30 flex items-center justify-center border-2 ${getStatusColor(annotation.status)}`}
            style={{ 
              left: annotation.position.x - 12, 
              top: annotation.position.y - 12
            }}
            onClick={() => setActiveAnnotation(
              activeAnnotation === annotation.id ? null : annotation.id
            )}
            data-testid={`annotation-marker-${annotation.id}`}
          >
            <MessageSquare className="w-3 h-3" />
          </div>

          {/* Annotation popup */}
          {activeAnnotation === annotation.id && (
            <div
              className="fixed bg-card border border-border rounded-lg shadow-xl p-4 w-80 z-40"
              style={{
                left: Math.min(annotation.position.x + 20, window.innerWidth - 340),
                top: Math.min(annotation.position.y, window.innerHeight - 200)
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(annotation.status)}
                  <span className="text-xs font-medium text-muted-foreground">
                    {getStatusText(annotation.status)}
                  </span>
                </div>
                <button
                  onClick={() => setActiveAnnotation(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Selected text */}
              <div className="bg-muted p-2 rounded-md mb-3">
                <p className="text-xs text-muted-foreground mb-1">Selected:</p>
                <p className="text-sm">"{annotation.selectedText}"</p>
              </div>

              {/* Main comment */}
              <div className="mb-3">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-sm font-medium">{annotation.author}</span>
                  <span className="text-xs text-muted-foreground">
                    {annotation.timestamp.toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-foreground">{annotation.text}</p>
              </div>

              {/* Replies */}
              {annotation.replies.length > 0 && (
                <div className="border-t border-border pt-3 mb-3">
                  {annotation.replies.map((reply) => (
                    <div key={reply.id} className="mb-2 last:mb-0">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-medium">{reply.author}</span>
                        <span className="text-xs text-muted-foreground">
                          {reply.timestamp.toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-foreground">{reply.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply form */}
              {replyingTo === annotation.id ? (
                <div className="border-t border-border pt-3">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Add a reply..."
                    className="w-full p-2 border border-border rounded-md text-sm resize-none h-16 focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  <div className="flex justify-end space-x-2 mt-2">
                    <button
                      onClick={() => setReplyingTo(null)}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSubmitReply(annotation.id)}
                      className="px-3 py-1 bg-primary text-primary-foreground text-xs rounded-md hover:bg-primary/90"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between items-center pt-3 border-t border-border">
                  <button
                    onClick={() => setReplyingTo(annotation.id)}
                    className="text-sm text-primary hover:underline"
                  >
                    Reply
                  </button>
                  <div className="flex space-x-1">
                    <select
                      value={annotation.status}
                      onChange={(e) =>
                        onUpdateAnnotation(annotation.id, {
                          status: e.target.value as FeedbackStatus
                        })
                      }
                      className="text-xs border border-border rounded px-2 py-1"
                    >
                      <option value="open">Open</option>
                      <option value="under_review">Under Review</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </>
  );
}