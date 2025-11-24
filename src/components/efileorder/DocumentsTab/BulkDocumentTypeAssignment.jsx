"use client"
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FileText, AlertCircle, CheckCircle2, Star } from "lucide-react";
import { DocumentTypeSelector } from "./DocumentTypeSelector";

export function BulkDocumentTypeAssignment({
  open,
  onClose,
  files,
  caseCategory,
  onAssign,
}) {
  const [fileAssignments, setFileAssignments] = useState([]);
  const [leadDocumentFile, setLeadDocumentFile] = useState(null);
  const [validationError, setValidationError] = useState(null);

  // Initialize file assignments
  useEffect(() => {
    if (open && files.length > 0) {
      setFileAssignments(
        files.map((file) => ({
          file,
          documentType: null,
          customDocumentName: '',
          isLeadEligible: false,
        }))
      );
      setLeadDocumentFile(null);
      setValidationError(null);
    }
  }, [open, files]);

  const handleTypeChange = (fileIndex, typeId, typeName, isLeadEligible) => {
    setFileAssignments((prev) =>
      prev.map((assignment, idx) => {
        if (idx === fileIndex) {
          // Auto-populate document name with type name if:
          // 1. Current name is empty
          // 2. OR current name still matches the original filename
          const shouldAutoPopulate = 
            !assignment.customDocumentName.trim() ||
            assignment.customDocumentName === assignment.file.name.replace('.pdf', '');
          
          return {
            ...assignment,
            documentType: typeId,
            isLeadEligible,
            customDocumentName: shouldAutoPopulate ? typeName : assignment.customDocumentName,
          };
        }
        return assignment;
      })
    );

    // Clear lead selection if the type is not eligible
    if (leadDocumentFile === fileAssignments[fileIndex].file && !isLeadEligible) {
      setLeadDocumentFile(null);
    }

    setValidationError(null);
  };

  const handleNameChange = (fileIndex, name) => {
    setFileAssignments((prev) =>
      prev.map((assignment, idx) =>
        idx === fileIndex ? { ...assignment, customDocumentName: name } : assignment
      )
    );
  };

  const handleLeadDocumentChange = (file) => {
    const assignment = fileAssignments.find((a) => a.file === file);
    if (!assignment?.isLeadEligible) {
      setValidationError("Selected document type is not eligible to be a lead document");
      return;
    }
    setLeadDocumentFile(file);
    setValidationError(null);
  };

  const handleAssign = () => {
    // Validate all files have types assigned
    const unassigned = fileAssignments.filter((a) => !a.documentType);
    if (unassigned.length > 0) {
      setValidationError(`Please assign document types to all ${unassigned.length} file(s)`);
      return;
    }

    // Validate all document names are not empty
    const emptyNames = fileAssignments.filter((a) => !a.customDocumentName.trim());
    if (emptyNames.length > 0) {
      setValidationError(`Please provide names for all ${emptyNames.length} file(s)`);
      return;
    }

    // Validate exactly one lead document is selected
    if (!leadDocumentFile) {
      setValidationError("Please select one document as the lead document");
      return;
    }

    // Create assignments map
    const assignments = new Map();
    fileAssignments.forEach((assignment) => {
      assignments.set(assignment.file, {
        documentType: assignment.documentType,
        documentName: assignment.customDocumentName.trim(),
        isLeadDocument: assignment.file === leadDocumentFile,
      });
    });

    onAssign(assignments);
    onClose();
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const isRowComplete = (assignment) => {
    return !!(assignment.documentType && assignment.customDocumentName.trim());
  };

  const completedCount = fileAssignments.filter(isRowComplete).length;
  const allComplete = completedCount === fileAssignments.length && leadDocumentFile !== null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Assign Document Types</DialogTitle>
          <DialogDescription>
            Select a document type and custom name for each file below. Designate one as the lead document.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {validationError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{validationError}</AlertDescription>
            </Alert>
          )}

          {/* Table */}
          <ScrollArea className="h-[400px] border rounded-md">
            <RadioGroup 
              value={leadDocumentFile?.name || ""} 
              onValueChange={(fileName) => {
                const file = fileAssignments.find(a => a.file.name === fileName)?.file;
                if (file) handleLeadDocumentChange(file);
              }}
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px]">Lead</TableHead>
                    <TableHead className="w-[300px]">Document Name</TableHead>
                    <TableHead className="w-[240px]">Document Type</TableHead>
                    <TableHead className="w-[80px] text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fileAssignments.map((assignment, index) => (
                    <TableRow key={index}>
                      {/* Lead Radio */}
                      <TableCell className="align-top">
                        <div className="flex items-center justify-center pt-2">
                          <RadioGroupItem
                            value={assignment.file.name}
                            id={`lead-${index}`}
                            disabled={!assignment.isLeadEligible}
                          />
                        </div>
                      </TableCell>

                      {/* Document Name - Now the primary field */}
                      <TableCell className="align-top">
                        <div className="space-y-1.5">
                          <Input
                            value={assignment.customDocumentName}
                            onChange={(e) => handleNameChange(index, e.target.value)}
                            placeholder={assignment.documentType ? "Enter document name" : "Select document type first"}
                            maxLength={100}
                            className="text-sm font-medium"
                            disabled={!assignment.documentType}
                          />
                          <div className="text-xs text-muted-foreground space-y-0.5">
                            <div>{assignment.customDocumentName.length}/100 characters</div>
                            <div className="flex items-center gap-1 text-[10px]">
                              <FileText className="h-3 w-3" />
                              <span className="truncate" title={assignment.file.name}>
                                File: {assignment.file.name}
                              </span>
                              <span>({formatFileSize(assignment.file.size)})</span>
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Document Type Selector */}
                      <TableCell className="align-top">
                        <div className="space-y-1">
                          <DocumentTypeSelector
                            value={assignment.documentType || ""}
                            onChange={(typeId, typeName, isLeadEligible) => 
                              handleTypeChange(index, typeId, typeName, isLeadEligible)
                            }
                            disabled={false}
                            hideBulkUpload={true}
                          />
                          {assignment.isLeadEligible && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                              Lead document eligible
                            </p>
                          )}
                        </div>
                      </TableCell>

                      {/* Status Indicator */}
                      <TableCell className="align-top">
                        <div className="flex justify-center pt-2">
                          {isRowComplete(assignment) ? (
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-muted" />
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </RadioGroup>
          </ScrollArea>

          {/* Progress Status */}
          <div className="text-sm space-y-1">
            <p className="text-muted-foreground">
              {completedCount} of {fileAssignments.length} files ready
              {leadDocumentFile && " • Lead document selected"}
            </p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
              = Lead document eligible
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            type="button" 
            onClick={handleAssign}
            disabled={!allComplete}
          >
            Continue to Upload
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
