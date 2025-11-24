"use client"
import { GripVertical, FileText, Trash2, Edit2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import ParticipantMultiSelect from "./ParticipantMultiSelect";
import AttorneySelect from "./AttorneySelect";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";
const DocumentPreviewModal = dynamic(
  () => import("./DocumentPreviewModal"),
  { ssr: false }
);

export default function DocumentCard({
  document,
  participants,
  attorneys,
  onUpdate,
  onDelete,
  onEdit
}) {
  const [showPreview, setShowPreview] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: document.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const filedByComplete = document.filed_on_behalf_of.length > 0;
  const refersToComplete = document.as_to_party_id !== null;
  const attorneyComplete = document.filed_by_attorney_id !== null;
  const allComplete = filedByComplete && refersToComplete && attorneyComplete;

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getParticipantNames = (ids) => {
    return ids.map(id => {
      const p = participants.find(p => p.id === id);
      return p?.organization_name || `${p?.first_name || ''} ${p?.last_name || ''}`.trim();
    }).filter(Boolean).join(", ");
  };

  const getAttorneyName = (id) => {
    if (!id) return "";
    const attorney = attorneys.find(a => a.id === id);
    return attorney ? `${attorney.first_name} ${attorney.last_name}${attorney.firm_name ? ' • ' + attorney.firm_name : ''}` : "";
  };

  const filedByNames = getParticipantNames(document.filed_on_behalf_of);
  const refersToName = document.as_to_party_id ? getParticipantNames([document.as_to_party_id]) : "";
  const attorneyName = getAttorneyName(document.filed_by_attorney_id);

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        "p-3 transition-colors",
        allComplete ? "border-2 border-purple-200" : "border-2 border-red-500"
      )}
    >
      {/* Line 1: Document info and actions */}
      <div className="flex items-center gap-2 mb-2">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>

        <FileText className="h-4 w-4 text-primary flex-shrink-0" />

        <button
          onClick={() => setShowPreview(true)}
          className="font-medium text-sm text-primary hover:underline cursor-pointer truncate max-w-[250px]"
          title={document.document_name}
        >
          {document.document_name}
        </button>

        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatFileSize(document.file_size)}
        </span>

        {document.is_lead_document && (
          <Badge variant="default" className="text-xs whitespace-nowrap">Lead</Badge>
        )}

        <div className="ml-auto flex items-center gap-2">
          {allComplete && (
            <span className="text-xs font-semibold text-green-600 whitespace-nowrap">
              COMPLETED
            </span>
          )}

          {onEdit && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onEdit(document)}
              title="Edit document type and assignments"
            >
              <Edit2 className="h-3 w-3" />
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-destructive hover:text-destructive"
            onClick={() => onDelete(document.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Line 2: Assignments */}
      <div className="flex items-center gap-6 text-xs pl-10">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <span className="text-muted-foreground font-medium whitespace-nowrap">FILED BY:</span>
          <span className="truncate" title={filedByNames || "Not assigned"}>
            {filedByNames || <span className="text-muted-foreground italic">Not assigned</span>}
          </span>
        </div>

        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <span className="text-muted-foreground font-medium whitespace-nowrap">REFERS TO:</span>
          <span className="truncate" title={refersToName || "Not assigned"}>
            {refersToName || <span className="text-muted-foreground italic">Not assigned</span>}
          </span>
        </div>

        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <span className="text-muted-foreground font-medium whitespace-nowrap">ATTORNEY:</span>
          <span className="truncate" title={attorneyName || "Not assigned"}>
            {attorneyName || <span className="text-muted-foreground italic">Not assigned</span>}
          </span>
        </div>
      </div>

      <DocumentPreviewModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        fileUrl={document.file_url}
        fileName={document.file_name}
      />
    </Card>
  );
}
