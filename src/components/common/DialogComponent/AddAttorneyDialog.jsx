import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Command, CommandInput } from "@/components/ui/command";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
// import { efileAttorneySchema, type EFileAttorneyData } from "@/lib/efileValidations";
import { US_STATES, SUFFIX_OPTIONS } from "@/utils/efileutils";
// import { supabase } from "@/integrations/supabase/client";
// import { toast } from "sonner";
// import { useAccountId } from "@/hooks/useAccountId";
// import { useUserRole } from "@/hooks/useUserRole";
// import { useQuery } from "@tanstack/react-query";
import { Trash2, GripVertical } from "lucide-react";


export default function AddAttorneyDialog({
    open,
    onOpenChange,
    efileOrderId,
    selectedAccountId,
    onSuccess,
    editMode = false,
    editAttorney = null
}) {
    // const { toast } = useToast();
    // const { data: userRoles } = useUserRole();
    // const isAdmin = userRoles?.includes('admin') || false;
    const isAdmin = true;
    const accountId = "1234"
    const accountIdData = typeof accountId === 'string' ? accountId : accountId?.data;
    const isLoadingAccountId = accountId && typeof accountId !== 'string' && accountId.isLoading;

    // Use selectedAccountId for admins, otherwise use account from hook
    const actualAccountId = isAdmin
        ? selectedAccountId
        : accountIdData;

    const [step, setStep] = useState("select");
    const [mode, setMode] = useState("existing");
    const [selectedAttorney, setSelectedAttorney] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterBarState, setFilterBarState] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(50);
    const existingAttorneys = [];
    // Fetch existing attorneys

    const form = useForm({
        // resolver: zodResolver(efileAttorneySchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            barId: "",
            barState: "CA",
            email: "",
            country: "United States",
        },
    });

    // Pre-fill form when editing an attorney
    useEffect(() => {
        if (open && editMode && editAttorney) {
            form.reset({
                firstName: editAttorney.first_name || '',
                middleName: editAttorney.middle_name || '',
                lastName: editAttorney.last_name || '',
                suffix: editAttorney.suffix || '',
                firmName: editAttorney.firm_name || '',
                barId: editAttorney.bar_id || '',
                barState: editAttorney.bar_state || '',
                email: editAttorney.email || '',
                phone: editAttorney.phone || '',
                addressLine1: editAttorney.address_line1 || '',
                addressLine2: editAttorney.address_line2 || '',
                city: editAttorney.city || '',
                state: editAttorney.state || '',
                zipCode: editAttorney.zip_code || '',
                country: editAttorney.country || 'United States',
            });
            setMode('add-edit');
            setSelectedAttorney(editAttorney);
            setStep('confirm');
        }
    }, [open, editMode, editAttorney, form]);

    // Filter attorneys for search and filters
    const filteredAttorneys = existingAttorneys?.filter(attorney => {
        // Search filter
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = !searchTerm || (
            attorney.first_name?.toLowerCase().includes(searchLower) ||
            attorney.last_name?.toLowerCase().includes(searchLower) ||
            attorney.bar_id?.toLowerCase().includes(searchLower) ||
            attorney.firm_name?.toLowerCase().includes(searchLower) ||
            attorney.email?.toLowerCase().includes(searchLower)
        );

        // Bar state filter
        const matchesBarState = filterBarState === "all" || attorney.bar_state === filterBarState;

        return matchesSearch && matchesBarState;
    }) || [];

    // Pagination
    const totalPages = Math.ceil(filteredAttorneys.length / pageSize);
    const paginatedAttorneys = filteredAttorneys.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );


    const handleSaveAttorney = async (data) => {
        // Don't show error if still loading

        onOpenChange(false);

    };

    const handleReset = () => {
        setStep("select");
        setSelectedAttorney(null);
        setSearchTerm("");
        setCurrentPage(1);
        form.reset();
    };

    // Show loading state while account ID is being fetched
    if (isLoadingAccountId) {
        return (
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Attorney</DialogTitle>
                    </DialogHeader>
                    <div className="flex items-center justify-center p-8">
                        <p className="text-muted-foreground">Loading account information...</p>
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            if (!isOpen) handleReset();
            onOpenChange(isOpen);
        }}>
            <DialogContent className="!max-w-5xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="cursor-move" id="draggable-dialog-header">
                    <div className="flex items-center gap-2">
                        <GripVertical className="h-5 w-5 text-muted-foreground" />
                        <DialogTitle>Add Attorney</DialogTitle>
                    </div>
                </DialogHeader>

                {step === "select" && (
                    <div className="space-y-6">
                        {/* Radio Buttons */}
                        <RadioGroup value={mode} onValueChange={(v) => setMode(v)}>
                            <div className="flex items-center space-x-8">
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="existing" id="mode-existing" />
                                    <Label htmlFor="mode-existing" className="font-normal cursor-pointer">
                                        Select an Existing Attorney
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="add-edit" id="mode-add" />
                                    <Label htmlFor="mode-add" className="font-normal cursor-pointer">
                                        Add or Edit Attorney
                                    </Label>
                                </div>
                            </div>
                        </RadioGroup>

                        {/* Self-Representation Message */}
                        <Alert>
                            <AlertDescription>
                                If you are representing yourself, please select "Is Self-Represented"
                                when adding yourself as a case participant.
                            </AlertDescription>
                        </Alert>

                        {mode === "existing" && (
                            <>
                                {/* Search and Filter Controls */}
                                <div className="flex gap-4 items-end">
                                    <div className="flex-1">
                                        <Label className={"mb-2"}>Search Attorneys</Label>
                                        <Command className="border rounded-md">
                                            <CommandInput
                                                placeholder="Search by name, bar number, firm, or email..."
                                                value={searchTerm}
                                                onValueChange={setSearchTerm}
                                            />
                                        </Command>
                                    </div>
                                    <div className="w-[200px]">
                                        <Label className={"mb-2"}>Filter Bar # by State</Label>
                                        <Select value={filterBarState} onValueChange={setFilterBarState}>
                                            <SelectTrigger className={"w-full !h-10"}>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All States</SelectItem>
                                                {US_STATES.map(state => (
                                                    <SelectItem key={state.value} value={state.value}>
                                                        {state.value} - {state.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {(searchTerm || filterBarState !== "all") && (
                                        <Button
                                            variant="outline"
                                            onClick={() => {
                                                setSearchTerm("");
                                                setFilterBarState("all");
                                                setCurrentPage(1);
                                            }}
                                        >
                                            Clear Filters
                                        </Button>
                                    )}
                                </div>

                                {/* Results Summary */}
                                <div className="text-sm text-muted-foreground">
                                    Showing {filteredAttorneys.length} of {existingAttorneys?.length || 0} attorneys
                                </div>

                                {/* Attorney Table */}
                                <ScrollArea className="h-[400px] border rounded-md">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Bar ID</TableHead>
                                                <TableHead>Address</TableHead>
                                                <TableHead>Phone</TableHead>
                                                <TableHead>Email</TableHead>
                                                <TableHead className="w-[80px]">Action</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {paginatedAttorneys.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                                                        {searchTerm ? "No attorneys found matching your search" : "No attorneys added yet"}
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                paginatedAttorneys.map((attorney) => (
                                                    <TableRow
                                                        key={attorney.id}
                                                        className="cursor-pointer hover:bg-muted"
                                                        // onClick={() => handleSelectAttorney(attorney)}
                                                    >
                                                        <TableCell>
                                                            {attorney.first_name} {attorney.middle_name} {attorney.last_name} {attorney.suffix}
                                                        </TableCell>
                                                        <TableCell>{attorney.bar_id}</TableCell>
                                                        <TableCell>
                                                            {attorney.address_line1 && `${attorney.address_line1}, ${attorney.city}, ${attorney.state}`}
                                                        </TableCell>
                                                        <TableCell>{attorney.phone}</TableCell>
                                                        <TableCell>{attorney.email}</TableCell>
                                                        <TableCell>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    // handleDeleteAttorney(attorney.id);
                                                                }}
                                                            >
                                                                <Trash2 className="h-4 w-4 text-destructive" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </ScrollArea>

                                {/* Pagination */}
                                {filteredAttorneys.length > 0 && (
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Label>Show</Label>
                                            <Select value={pageSize.toString()} onValueChange={(v) => {
                                                setPageSize(Number(v));
                                                setCurrentPage(1);
                                            }}>
                                                <SelectTrigger className="w-[100px]">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="10">10</SelectItem>
                                                    <SelectItem value="25">25</SelectItem>
                                                    <SelectItem value="50">50</SelectItem>
                                                    <SelectItem value="100">100</SelectItem>
                                                    <SelectItem value={filteredAttorneys.length.toString()}>All</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Label>entries</Label>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                                disabled={currentPage === 1}
                                            >
                                                Previous
                                            </Button>
                                            <span className="text-sm">
                                                Page {currentPage} of {totalPages}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                                disabled={currentPage === totalPages}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {mode === "add-edit" && (
                            <Button onClick={() => {
                                setSelectedAttorney(null);
                                form.reset();
                                setStep("confirm");
                            }}>
                                Continue to Add New Attorney
                            </Button>
                        )}

                        {/* Footer Buttons */}
                        <div className="flex justify-end gap-3">
                            <Button variant="outline" onClick={() => onOpenChange(false)}>
                                Cancel
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step 2: Confirm/Edit Attorney Details */}
                {step === "confirm" && (
                    <div className="space-y-6">
                        <p className="text-sm text-muted-foreground">
                            Please confirm the information below.
                        </p>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(handleSaveAttorney)} className="space-y-6">
                                {/* Name Section */}
                                <div className="grid grid-cols-4 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="firstName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>First *</FormLabel>
                                                <FormControl>
                                                    <Input {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="middleName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Middle</FormLabel>
                                                <FormControl>
                                                    <Input {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="lastName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Last *</FormLabel>
                                                <FormControl>
                                                    <Input {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="suffix"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Suffix</FormLabel>
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className={"w-full"}>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {SUFFIX_OPTIONS.map((suffix) => (
                                                            <SelectItem key={suffix.value} value={suffix.value}>
                                                                {suffix.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                {/* Firm Name */}
                                <FormField
                                    control={form.control}
                                    name="firmName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Firm Name</FormLabel>
                                            <FormControl>
                                                <Input {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Bar Information */}
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="barId"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Bar ID *</FormLabel>
                                                <FormControl>
                                                    <Input {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="barState"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Bar State *</FormLabel>
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className={"w-full"}>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {US_STATES.map((state) => (
                                                            <SelectItem key={state.value} value={state.value}>
                                                                {state.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                {/* Country */}
                                <FormField
                                    control={form.control}
                                    name="country"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Country</FormLabel>
                                            <FormControl>
                                                <Input {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Address */}
                                <FormField
                                    control={form.control}
                                    name="addressLine1"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Address</FormLabel>
                                            <FormControl>
                                                <Input {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="addressLine2"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Input {...field} placeholder="Address Line 2" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* City, State, Zip */}
                                <div className="grid grid-cols-3 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="city"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>City</FormLabel>
                                                <FormControl>
                                                    <Input {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="state"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>State</FormLabel>
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className={"w-full"}>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {US_STATES.map((state) => (
                                                            <SelectItem key={state.value} value={state.value}>
                                                                {state.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="zipCode"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Zip Code</FormLabel>
                                                <FormControl>
                                                    <Input {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                {/* Phone & Email */}
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="phone"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Phone</FormLabel>
                                                <FormControl>
                                                    <Input {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email *</FormLabel>
                                                <FormControl>
                                                    <Input {...field} type="email" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                {/* Footer Buttons */}
                                <div className="flex justify-end gap-3">
                                    <Button type="button" variant="outline" onClick={() => setStep("select")}>
                                        Back
                                    </Button>
                                    <Button type="submit">
                                        Save
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
