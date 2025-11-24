import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, Save, ChevronDown, FileText } from "lucide-react";
// import { supabase } from "@/integrations/supabase/client";
import DocumentCard from "./DocumentCard";
import { BulkDocumentTypeAssignment } from "./BulkDocumentTypeAssignment";
import { BulkUploadProgress } from "./BulkUploadProgress";
import { DocumentTypeSelector } from "./DocumentTypeSelector";
import ParticipantMultiSelect from "./ParticipantMultiSelect";
import AttorneySelect from "./AttorneySelect";
import { DndContext, closestCenter, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function DocumentsTab({ efileOrderId, onNext, onBack }) {
    const fileInputRef = useRef(null);

    const [documents, setDocuments] = useState([]);
    const [participants, setParticipants] = useState([]);
    const [attorneys, setAttorneys] = useState([]);
    const [caseCategory, setCaseCategory] = useState("Civil Unlimited");
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState([]);
    const [currentUploadIndex, setCurrentUploadIndex] = useState(0);

    // Document type selection
    const [selectedDocumentType, setSelectedDocumentType] = useState(null);
    const [selectedDocumentTypeName, setSelectedDocumentTypeName] = useState("");
    const [customDocumentName, setCustomDocumentName] = useState("");
    const [isLeadEligible, setIsLeadEligible] = useState(false);

    // Bulk document type assignment
    const [showTypeAssignmentDialog, setShowTypeAssignmentDialog] = useState(false);
    const [pendingFiles, setPendingFiles] = useState([]);

    // Lead Document Protection
    const [documentToDelete, setDocumentToDelete] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // Edit document dialog
    const [editingDocument, setEditingDocument] = useState(null);
    const [showEditDialog, setShowEditDialog] = useState(false);

    useEffect(() => {
        // if (efileOrderId) {
        //     loadCaseInfo();
        //     loadParticipants();
        //     loadAttorneys();
        //     loadDocuments();
        // }
    }, [efileOrderId]);

    // Phase 6: Smart Auto-Fill Logic

    const handleUploadFromComputer = () => {
        fileInputRef.current?.click();
    };

    

    const handleDragEnd = async (event) => {
        const { active, over } = event;

        if (!over || active.id === over.id) return;

        const oldIndex = documents.findIndex(doc => doc.id === active.id);
        const newIndex = documents.findIndex(doc => doc.id === over.id);

        const reorderedDocuments = arrayMove(documents, oldIndex, newIndex).map((doc, index) => ({
            ...doc,
            display_order: index
        }));

        setDocuments(reorderedDocuments);

        // Update database
        const updates = reorderedDocuments.map(doc =>
            supabase
                .from("efile_documents")
                .update({ display_order: doc.display_order })
                .eq("id", doc.id)
        );

        await Promise.all(updates);
    };

    const canContinue = useMemo(() => {
        if (documents.length === 0) return false;

        // Must have at least one lead document
        const hasLeadDocument = documents.some(d => d.is_lead_document);
        if (!hasLeadDocument) return false;

        // All documents must be complete
        return documents.every(doc =>
            doc.filed_on_behalf_of.length > 0 &&
            doc.as_to_party_id !== null &&
            doc.filed_by_attorney_id !== null
        );
    }, [documents]);

    return (
        <div className="space-y-6">
            <Alert>
                <AlertDescription className="space-y-2">
                    <p className="font-semibold">Important Document Guidelines:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Upload Lead Document First</li>
                        <li>Please review all document details prior to submission</li>
                        <li>Documents must be text-searchable (not scanned images)</li>
                    </ul>
                </AlertDescription>
            </Alert>

            {documents.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Documents To Be Filed</h3>

                    <DndContext
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={documents.map(doc => doc.id)}
                            strategy={verticalListSortingStrategy}
                        >
                            <div className="space-y-3">
                                {documents.map((document) => (
                                    <DocumentCard
                                        key={document.id}
                                        document={document}
                                        participants={participants}
                                        attorneys={attorneys}
                                        onUpdate={handleUpdateDocument}
                                        onDelete={handleDeleteDocument}
                                        onEdit={(doc) => {
                                            setEditingDocument(doc);
                                            setShowEditDialog(true);
                                        }}
                                    />
                                ))}
                            </div>
                        </SortableContext>
                    </DndContext>
                </div>
            )}

            <Card className="p-6">
                <div className="space-y-4">
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Upload Document</h3>

                        {/* Document Type Selector */}
                        <div className="space-y-2 mb-4">
                            <Label htmlFor="document-type">Document Type *</Label>
                            <DocumentTypeSelector
                                value={selectedDocumentType}
                                onChange={(typeId, typeName, leadEligible) => {
                                    setSelectedDocumentType(typeId);
                                    setSelectedDocumentTypeName(typeName);
                                    setIsLeadEligible(leadEligible);
                                    setCustomDocumentName("");
                                }}
                                disabled={isUploading}
                            />
                            <p className="text-xs text-muted-foreground">
                                {selectedDocumentType === "BULK_UPLOAD"
                                    ? "Select this to upload multiple documents at once"
                                    : "Select the document type before uploading"}
                            </p>
                        </div>

                        {/* Document Name Field - Only show if NOT bulk upload */}
                        {selectedDocumentType && selectedDocumentType !== "BULK_UPLOAD" && (
                            <div className="space-y-2 mb-4">
                                <Label htmlFor="document-name">Document Name (Optional)</Label>
                                <Input
                                    id="document-name"
                                    value={customDocumentName}
                                    onChange={(e) => setCustomDocumentName(e.target.value)}
                                    placeholder={`Leave blank to use: ${selectedDocumentTypeName}`}
                                    disabled={isUploading}
                                    maxLength={100}
                                />
                                <p className="text-xs text-muted-foreground">
                                    {customDocumentName ? `${customDocumentName.length}/100 characters` :
                                        `Defaults to: ${selectedDocumentTypeName}`}
                                </p>
                            </div>
                        )}

                        <p className="text-sm text-muted-foreground mb-4">
                            {!selectedDocumentType ? (
                                "Please select a document type above before uploading"
                            ) : selectedDocumentType === "BULK_UPLOAD" ? (
                                "Select multiple PDF files to upload. You'll assign types and names to each file."
                            ) : (
                                `Select a PDF file to upload as "${selectedDocumentTypeName}". ${documents.length === 0 && isLeadEligible
                                    ? "This will automatically be designated as the Lead Document."
                                    : ""
                                }`
                            )}
                        </p>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,application/pdf"
                            // onChange={handleFileUpload}
                            className="hidden"
                            id="file-upload"
                            multiple={selectedDocumentType === "BULK_UPLOAD"}
                        />

                        {/* Phase 3: Multiple Upload Sources Dropdown */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    disabled={isUploading || !efileOrderId || !selectedDocumentType}
                                    className="w-full sm:w-auto"
                                >
                                    <Upload className="h-4 w-4 mr-2" />
                                    {isUploading ? "Uploading..." : selectedDocumentType === "BULK_UPLOAD" ? "Upload Multiple Documents" : "Upload Document"}
                                    <ChevronDown className="h-4 w-4 ml-2" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56 bg-background z-50 border border-border">
                                <DropdownMenuItem onClick={handleUploadFromComputer}>
                                    <Upload className="h-4 w-4 mr-2" />
                                    Upload from Computer
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: "Coming Soon", description: "NetDocuments integration will be available soon." })}>
                                    <FileText className="h-4 w-4 mr-2" />
                                    NetDocuments
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: "Coming Soon", description: "iManage integration will be available soon." })}>
                                    <FileText className="h-4 w-4 mr-2" />
                                    iManage
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: "Coming Soon", description: "Clio integration will be available soon." })}>
                                    <FileText className="h-4 w-4 mr-2" />
                                    Clio
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {uploadProgress.length > 0 && (
                            <BulkUploadProgress
                                files={uploadProgress}
                                currentFile={currentUploadIndex}
                                totalFiles={uploadProgress.length}
                            />
                        )}
                    </div>
                </div>
            </Card>

            {/* Bulk Document Type Assignment Dialog */}
            <BulkDocumentTypeAssignment
                open={showTypeAssignmentDialog}
                onClose={() => {
                    setShowTypeAssignmentDialog(false);
                    setPendingFiles([]);
                    if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                    }
                }}
                files={pendingFiles}
                caseCategory={caseCategory}
                onAssign={(assignments) => {
                    performBulkUpload(assignments);
                    setShowTypeAssignmentDialog(false);
                    setPendingFiles([]);
                }}
            />

            {/* Lead Document Delete Confirmation */}
            <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Lead Document?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This is the lead document for this filing. Deleting it will require you to upload a new lead document before you can continue. Are you sure?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => {
                            setShowDeleteConfirm(false);
                            setDocumentToDelete(null);
                        }}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => documentToDelete && performDelete(documentToDelete)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Edit Document Dialog */}
            {editingDocument && (
                <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
                    <DialogContent className="max-w-4xl max-h-[90vh]">
                        <DialogHeader>
                            <DialogTitle>Edit Document Assignments</DialogTitle>
                            <DialogDescription>
                                Update document type and participant/attorney assignments for {editingDocument.document_name}
                            </DialogDescription>
                        </DialogHeader>
                        <ScrollArea className="max-h-[60vh] pr-4">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <Label>Document Type</Label>
                                    <DocumentTypeSelector
                                        value={editingDocument.document_type}
                                        onChange={(typeId, typeName) => {
                                            setEditingDocument({ ...editingDocument, document_type: typeName });
                                        }}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Document Name</Label>
                                    <Input
                                        value={editingDocument.document_name}
                                        onChange={(e) => setEditingDocument({ ...editingDocument, document_name: e.target.value })}
                                        placeholder="Document name"
                                    />
                                </div>

                                <ParticipantMultiSelect
                                    participants={participants}
                                    selectedIds={editingDocument.filed_on_behalf_of}
                                    onChange={(ids) => setEditingDocument({ ...editingDocument, filed_on_behalf_of: ids })}
                                    label="FILED BY"
                                    helpText="The parties you are filing on behalf of."
                                    placeholder="Select parties..."
                                />

                                <ParticipantMultiSelect
                                    participants={participants}
                                    selectedIds={editingDocument.as_to_party_id ? [editingDocument.as_to_party_id] : []}
                                    onChange={(ids) => setEditingDocument({ ...editingDocument, as_to_party_id: ids[0] || null })}
                                    label="REFERS TO"
                                    helpText="The parties you are filing against."
                                    placeholder="Select party..."
                                />

                                <AttorneySelect
                                    attorneys={attorneys}
                                    selectedId={editingDocument.filed_by_attorney_id}
                                    onChange={(id) => setEditingDocument({ ...editingDocument, filed_by_attorney_id: id })}
                                    label="FILED BY REPRESENTATION"
                                    helpText="The attorney filing the document."
                                    placeholder="Select attorney..."
                                />
                            </div>
                        </ScrollArea>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                                Cancel
                            </Button>
                            <Button onClick={() => {
                                handleUpdateDocument(editingDocument.id, {
                                    document_name: editingDocument.document_name,
                                    document_type: editingDocument.document_type,
                                    filed_on_behalf_of: editingDocument.filed_on_behalf_of,
                                    as_to_party_id: editingDocument.as_to_party_id,
                                    filed_by_attorney_id: editingDocument.filed_by_attorney_id,
                                });
                                setShowEditDialog(false);
                                setEditingDocument(null);
                            }}>
                                Save Changes
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}

            <div className="flex justify-between items-center">
                <div className="flex gap-3">
                    <Button type="button" variant="outline" onClick={onBack}>
                        Back to Participants
                    </Button>
                    <Button
                        onClick={onNext}
                        disabled={!canContinue}
                    >
                        Continue to Order Details
                    </Button>
                </div>

                <Button
                    type="button"
                    onClick={() => {
                        toast({
                            title: "Draft Saved",
                            description: "Your eFiling order has been saved as a draft.",
                        });
                    }}
                >
                    <Save className="h-4 w-4 mr-2" />
                    Save as Draft
                </Button>
            </div>

        </div>
    );
}
