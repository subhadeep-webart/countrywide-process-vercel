import { useState } from "react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Pencil, X, Save, Scale, Plus, Copy } from "lucide-react";
import { INTERPRETER_LANGUAGES } from "@/utils/constant";
import AddParticipantDialog from "@/components/common/DialogComponent/AddParticipantDialog";
import AddAttorneyDialog from "@/components/common/DialogComponent/AddAttorneyDialog";
// import CopyParticipantDialog from "./CopyParticipantDialog";
// import EditParticipantDialog from "./EditParticipantDialog";
import { toast } from "sonner";

export default function CaseParticipantsTab({
    efileOrderId,
    onNext,
    onBack,
    filingType,
    selectedAccountId
}) {
    const [showAddParty, setShowAddParty] = useState(false);
    const [showAddAttorney, setShowAddAttorney] = useState(false);
    const [showCopyParty, setShowCopyParty] = useState(false);
    const [selectedPartyToCopy, setSelectedPartyToCopy] = useState(null);
    const [entriesPerPage, setEntriesPerPage] = useState(50);
    const [currentPage, setCurrentPage] = useState(1);
    const [showLeadClientChangeDialog, setShowLeadClientChangeDialog] = useState(false);
    const [pendingLeadClientChange, setPendingLeadClientChange] = useState(null);
    const [showEditParticipant, setShowEditParticipant] = useState(false);
    const [selectedParticipantToEdit, setSelectedParticipantToEdit] = useState(null);
    const [showDeleteLeadClientDialog, setShowDeleteLeadClientDialog] = useState(false);
    const [participantToDelete, setParticipantToDelete] = useState(null);
    const [selectedAttorney, setSelectedAttorney] = useState(null);

    const cancelDeleteLeadClient = () => {
        setShowDeleteLeadClientDialog(false);
        setParticipantToDelete(null);
    };


    const cancelLeadClientChange = () => {
        setShowLeadClientChangeDialog(false);
        setPendingLeadClientChange(null);
    };

    const handleContinue = () => {
        onNext();
    };

    const handleEditAttorney = (attorney) => {
        setSelectedAttorney(attorney);
        setShowAddAttorney(true);
    };

    const handleCopyExistingParticipant = (participant) => {
        setSelectedPartyToCopy(participant);
        setShowCopyParty(true);
    };

    return (
        <div className="space-y-6">
            {/* Show existing participants from previous case if subsequent filing */}
            {filingType === "Subsequent Filing" && existingParticipants && existingParticipants.length > 0 && (
                <Card className="p-6">
                    <div className="mb-4">
                        <h3 className="text-lg font-semibold">Existing Case Participants</h3>
                        <p className="text-sm text-muted-foreground">Select participants from the previous case to include</p>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead className="w-[100px]">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[].map((participant) => (
                                <TableRow key={participant.id}>
                                    <TableCell className="font-medium">
                                        {participant.party_type === "Person"
                                            ? `${participant.first_name} ${participant.middle_name || ''} ${participant.last_name}`
                                            : participant.organization_name}
                                    </TableCell>
                                    <TableCell>
                                        {participant.role}
                                    </TableCell>
                                    <TableCell>{participant.party_type}</TableCell>
                                    <TableCell>{participant.email || 'N/A'}</TableCell>
                                    <TableCell>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleCopyExistingParticipant(participant)}
                                        >
                                            Copy
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
            )}

            {/* Show existing attorneys from previous case if subsequent filing */}
            {filingType === "Subsequent Filing" && [].length > 0 && (
                <Card className="p-6">
                    <div className="mb-4">
                        <h3 className="text-lg font-semibold">Existing Case Attorneys</h3>
                        <p className="text-sm text-muted-foreground">Select attorneys from the previous case to include</p>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Bar ID</TableHead>
                                <TableHead>Firm</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead className="w-[100px]">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[].map((attorneyAssignment) => {
                                const attorney = attorneyAssignment.attorney;
                                return (
                                    <TableRow key={attorneyAssignment.id}>
                                        <TableCell className="font-medium">
                                            {attorney.first_name} {attorney.middle_name || ''} {attorney.last_name}
                                        </TableCell>
                                        <TableCell>{attorney.bar_id}</TableCell>
                                        <TableCell>{attorney.firm_name || 'N/A'}</TableCell>
                                        <TableCell>{attorney.email}</TableCell>
                                        <TableCell>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleCopyAttorney(attorneyAssignment)}
                                            >
                                                Copy
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </Card>
            )}

            <Card className="p-6">
                <div className="flex gap-3 mb-6">
                    <Button onClick={() => setShowAddParty(true)} variant="outline">
                        Add Party
                    </Button>
                    <Button onClick={() => setShowAddAttorney(true)} variant="outline">
                        Add Attorney
                    </Button>
                </div>

                {[].length > 0 ? (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead className="w-[100px]">Lead Client</TableHead>
                                    <TableHead className="w-[100px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {[].map((party, index) => {
                                    const isParticipant = party.type === 'participant';
                                    const isAttorney = party.type === 'attorney';

                                    return (
                                        <TableRow
                                            key={party.id}
                                            className={
                                                isAttorney
                                                    ? "bg-amber-50"
                                                    : index % 2 === 0
                                                        ? "bg-blue-50"
                                                        : "bg-white"
                                            }
                                        >
                                            {/* Type Column */}
                                            <TableCell>
                                                {isAttorney ? (
                                                    <div className="flex items-center gap-2">
                                                        <Scale className="h-4 w-4 text-amber-600" />
                                                        <span className="font-medium text-amber-700">Attorney</span>
                                                    </div>
                                                ) : (
                                                    <span>{party.data.party_type}</span>
                                                )}
                                            </TableCell>

                                            {/* Name Column */}
                                            <TableCell className="font-medium">
                                                <div>
                                                    {isAttorney ? (
                                                        `${party.data.first_name} ${party.data.middle_name || ''} ${party.data.last_name} ${party.data.suffix || ''}`.trim()
                                                    ) : party.data.party_type === 'Person' ? (
                                                        `${party.data.first_name} ${party.data.last_name}`
                                                    ) : (
                                                        party.data.organization_name
                                                    )}
                                                </div>
                                                {isParticipant && party.data.requires_interpreter && party.data.interpreter_language && (
                                                    <div className="text-xs text-muted-foreground mt-1">
                                                        Interpreter: {INTERPRETER_LANGUAGES.find(l => l.value === party.data.interpreter_language)?.label}
                                                    </div>
                                                )}
                                                {isParticipant && party.data.is_self_represented && (
                                                    <div className="text-xs text-muted-foreground mt-1">
                                                        Self-Represented
                                                    </div>
                                                )}
                                            </TableCell>

                                            {/* Role Column */}
                                            <TableCell>
                                                {isAttorney ? (
                                                    <div>
                                                        <div>{party.data.firm_name || 'Attorney'}</div>
                                                        <div className="text-xs text-muted-foreground">
                                                            Bar #{party.data.bar_id} ({party.data.bar_state})
                                                        </div>
                                                    </div>
                                                ) : (
                                                    party.data.role
                                                )}
                                            </TableCell>

                                            {/* Email Column */}
                                            <TableCell>
                                                {isAttorney ? party.data.email : (party.data.email || 'N/A')}
                                            </TableCell>

                                            {/* Lead Client Column - Only show for participants */}
                                            <TableCell>
                                                {isParticipant && (
                                                    <RadioGroup
                                                        value={participants?.find(p => p.is_lead_client)?.id || ""}
                                                        onValueChange={(value) => {
                                                            const selectedParticipant = participants?.find(p => p.id === value);
                                                            const participantName = selectedParticipant?.party_type === "Person"
                                                                ? `${selectedParticipant.first_name} ${selectedParticipant.last_name}`
                                                                : selectedParticipant?.organization_name || "this participant";
                                                            handleToggleLeadClient(value, participantName);
                                                        }}
                                                    >
                                                        <RadioGroupItem value={party.data.id} />
                                                    </RadioGroup>
                                                )}
                                            </TableCell>

                                            {/* Actions Column */}
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => {
                                                            if (isAttorney) {
                                                                handleEditAttorney(party.data);
                                                            } else {
                                                                setSelectedParticipantToEdit(party.data);
                                                                setShowEditParticipant(true);
                                                            }
                                                        }}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => {
                                                            if (isAttorney) {
                                                                handleDeleteAttorney(party.id);
                                                            } else {
                                                                handleDeleteParticipant(party.data);
                                                            }
                                                        }}
                                                    >
                                                        <X className="h-4 w-4 text-red-500" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>

                        {/* Pagination Footer */}
                        <div className="mt-4 flex items-center justify-between bg-blue-500 text-white px-4 py-3 rounded">
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2">
                                    <span>Show</span>
                                    <Select
                                        value={entriesPerPage.toString()}
                                        onValueChange={(v) => {
                                            setEntriesPerPage(Number(v));
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <SelectTrigger className="w-20 bg-white text-black">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="10">10</SelectItem>
                                            <SelectItem value="25">25</SelectItem>
                                            <SelectItem value="50">50</SelectItem>
                                            <SelectItem value="100">100</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <span>entries</span>
                                </div>
                                <span>| {totalParties} parties in this case.</span>
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(1)}
                                    className="text-white hover:bg-white/20"
                                >
                                    First
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                    className="text-white hover:bg-white/20"
                                >
                                    Previous
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="bg-white/20 text-white hover:bg-white/30"
                                >
                                    {currentPage}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={currentPage >= totalPages}
                                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                    className="text-white hover:bg-white/20"
                                >
                                    Next
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={currentPage >= totalPages}
                                    onClick={() => setCurrentPage(totalPages)}
                                    className="text-white hover:bg-white/20"
                                >
                                    Last
                                </Button>
                            </div>
                        </div>
                    </>
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">
                        {`No participants added yet. Click "Add Party" to get started.`}
                    </p>
                )}
            </Card>


            <div className="flex justify-between items-center">
                <div className="flex gap-3">
                    <Button type="button" variant="outline" onClick={onBack}>
                        Back to Case Info
                    </Button>
                    <Button type="button" onClick={handleContinue}>
                        Continue to Documents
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

            <AddParticipantDialog
                open={showAddParty}
                onOpenChange={setShowAddParty}
                efileOrderId={efileOrderId}
                onSuccess={() => {
                    refetchParticipants();
                    setShowAddParty(false);
                }}
            />

            <AddAttorneyDialog
                open={showAddAttorney}
                onOpenChange={(open) => {
                    setShowAddAttorney(open);
                    if (!open) setSelectedAttorney(null);
                }}
                efileOrderId={efileOrderId}
                selectedAccountId={selectedAccountId}
                onSuccess={() => {
                    refetchAttorneys();
                    setShowAddAttorney(false);
                }}
                editMode={!!selectedAttorney}
                editAttorney={selectedAttorney}
            />

            {/* <CopyParticipantDialog
                open={showCopyParty}
                onOpenChange={setShowCopyParty}
                participant={selectedPartyToCopy}
                efileOrderId={efileOrderId}
                onSuccess={() => {
                    refetchParticipants();
                    setShowCopyParty(false);
                }}
            />

            <EditParticipantDialog
                open={showEditParticipant}
                onOpenChange={setShowEditParticipant}
                participant={selectedParticipantToEdit}
                onSuccess={() => {
                    refetchParticipants();
                    setShowEditParticipant(false);
                    setSelectedParticipantToEdit(null);
                }}
            /> */}

            {/* Lead Client Change Confirmation Dialog */}
            <AlertDialog open={showLeadClientChangeDialog} onOpenChange={setShowLeadClientChangeDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Change Lead Client?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to change your lead client to {pendingLeadClientChange?.participantName}?
                            The lead client has a Billing ID associated with it.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={cancelLeadClientChange}>No</AlertDialogCancel>
                        <AlertDialogAction>Yes</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Lead Client Confirmation Dialog */}
            <AlertDialog open={showDeleteLeadClientDialog} onOpenChange={setShowDeleteLeadClientDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Lead Client?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {`Are you sure you want to delete your lead client "{participantToDelete?.name}"?
                            This action cannot be undone.`}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={cancelDeleteLeadClient}>No</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Yes, Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
