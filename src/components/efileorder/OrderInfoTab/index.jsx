"use client"

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ALL_ACCOUNTS, CALIFORNIA_COUNTIES } from "@/utils/efileutils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import ServiceAfterFilingSection from "./ServiceAfterFilingSection";
import { Check, ChevronsUpDown, HelpCircle, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";

const OrderInfoTab = ({ setFilingType, onNext }) => {
    const [showLAModal, setShowLAModal] = useState(false);
    const isAdmin = true;
    const [selectedAccountId, setSelectedAccountId] = useState("");
    const [showServiceSection, setShowServiceSection] = useState(false);
    const [accountSearchOpen, setAccountSearchOpen] = useState(false);
    const [isFederal, setIsFederal] = useState(false);
    const [showFederalModal, setShowFederalModal] = useState(false);
    const [showEServeProof, setShowEServeProof] = useState(false);

    const form = useForm({
        // resolver: zodResolver(efileOrderInfoSchema),
        defaultValues: {
            state: "California",
            county: "",
            filingType: undefined,
            eserveParticipants: false,
            autoCreateProof: false,
            serveAfterFiling: false,
        },
    });


    const watchFilingType = form.watch("filingType");
    const watchEServeParticipants = form.watch("eserveParticipants");

    useEffect(() => {
        if (watchFilingType === "Case Initiation") {
            // Show service section by default for case initiation
            setShowServiceSection(true);
        } else {
            setShowServiceSection(false);
        }
    }, [watchFilingType]);

    useEffect(() => {
        if (isFederal) {
            setShowFederalModal(true);
        }
    }, [isFederal]);

    useEffect(() => {
        if (!watchEServeParticipants) {
            setShowEServeProof(false);
            form.setValue("autoCreateProof", false);
        } else {
            setShowEServeProof(true);
        }
    }, [watchEServeParticipants, form]);

    return (
        <>
            <TooltipProvider>
                <Form {...form}>
                    <form className="space-y-6">
                        {/* Account Selection for Admins */}
                        {isAdmin && (
                            <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 shadow-lg">
                                <CardHeader className="pb-4">
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1.5">
                                            <CardTitle className="text-xl flex items-center gap-2">
                                                <span className="text-primary">📋</span>
                                                Filing on Behalf of Account
                                            </CardTitle>
                                            <CardDescription className="text-base">
                                                Select which account this eFiling order should be associated with.
                                                You are filing as an administrator on behalf of the selected account.
                                            </CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="account-select" className="text-base font-semibold">
                                            Account Selection *
                                        </Label>
                                        <Popover open={accountSearchOpen} onOpenChange={setAccountSearchOpen}>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    role="combobox"
                                                    className="w-full justify-between h-12"
                                                >
                                                    {selectedAccountId
                                                        ? ALL_ACCOUNTS?.find((a) => a.id === selectedAccountId)?.name
                                                        : "Search accounts..."}
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-[600px] p-0">
                                                <Command>
                                                    <CommandInput placeholder="Search by name, number, or type..." />
                                                    <CommandEmpty>No accounts found.</CommandEmpty>
                                                    <CommandGroup>
                                                        <CommandList>
                                                            {ALL_ACCOUNTS?.map((account) => (
                                                                <CommandItem
                                                                    key={account.id}
                                                                    value={`${account.name} ${account.account_number} ${account.account_type || ''}`}
                                                                    onSelect={() => {
                                                                        setSelectedAccountId(account.id);
                                                                        setAccountSearchOpen(false);
                                                                    }}
                                                                >
                                                                    <Check
                                                                        className={cn(
                                                                            "mr-2 h-4 w-4",
                                                                            selectedAccountId === account.id ? "opacity-100" : "opacity-0"
                                                                        )}
                                                                    />
                                                                    {account.name} ({account.account_number} - {account.account_type || 'N/A'})
                                                                </CommandItem>
                                                            ))}
                                                        </CommandList>
                                                    </CommandGroup>
                                                </Command>
                                            </PopoverContent>
                                        </Popover>
                                        {!selectedAccountId && (
                                            <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">
                                                ⚠️ Please select an account before proceeding
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        <Card className="p-6">
                            <div className="grid grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="state"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Select State *</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger className={"w-full !h-10"}>
                                                        <SelectValue placeholder="Select state" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="California">California</SelectItem>
                                                    <SelectItem value="Illinois">Illinois</SelectItem>
                                                    <SelectItem value="Indiana">Indiana</SelectItem>
                                                    <SelectItem value="Maryland">Maryland</SelectItem>
                                                    <SelectItem value="Texas">Texas</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="county"
                                    render={({ field }) => (
                                        <FormItem>
                                            <div className="flex items-center gap-4">
                                                <div className="flex-1">
                                                    <FormLabel className={"mb-2"}>Select County *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className={"w-full !h-10"}>
                                                                <SelectValue placeholder="Select county" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent
                                                            position="popper"
                                                            sideOffset={5}
                                                            className="max-h-[min(350px,var(--radix-select-content-available-height))]"
                                                        >
                                                            {CALIFORNIA_COUNTIES.map((county) => (
                                                                <SelectItem key={county} value={county}>
                                                                    {county}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </div>
                                                <div className="flex items-center space-x-2 mt-8">
                                                    <Checkbox
                                                        id="federal"
                                                        checked={isFederal}
                                                        onCheckedChange={(checked) => {
                                                            setIsFederal(checked);
                                                            if (checked) {
                                                                setShowFederalModal(true);
                                                            }
                                                        }}
                                                        className={"rounded-full"}
                                                    />
                                                    <Label htmlFor="federal" className="font-normal cursor-pointer whitespace-nowrap">
                                                        Federal
                                                    </Label>
                                                </div>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </Card>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Left Column: Filing Type */}
                            <Card className="p-6">
                                <FormField
                                    control={form.control}
                                    name="filingType"
                                    render={({ field }) => (
                                        <FormItem className="space-y-3">
                                            <FormLabel className="flex items-center gap-2">
                                                Filing Type *
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                                                    </TooltipTrigger>
                                                    <TooltipContent className="max-w-xs">
                                                        <p>Select Case Initiation to start a new case or select Subsequent Filing if you have an existing case with a case number.</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </FormLabel>
                                            <FormControl>
                                                <RadioGroup
                                                    onValueChange={field.onChange}
                                                    value={field.value}
                                                    className="flex flex-col space-y-2"
                                                >
                                                    <div className="flex items-center space-x-2">
                                                        <RadioGroupItem value="Subsequent Filing" id="subsequent" />
                                                        <Label htmlFor="subsequent" className="font-normal cursor-pointer">
                                                            Subsequent Filing
                                                        </Label>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <RadioGroupItem value="Case Initiation" id="initiation" />
                                                        <Label htmlFor="initiation" className="font-normal cursor-pointer">
                                                            Case Initiation
                                                        </Label>
                                                    </div>
                                                </RadioGroup>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </Card>

                            {/* Right Column: Serve After Filing Question ONLY (for Case Initiation) */}
                            {watchFilingType === "Case Initiation" && showServiceSection && (
                                <ServiceAfterFilingSection form={form} showDetailsOnly={false} />
                            )}

                            {/* Placeholder when Subsequent Filing is selected to maintain grid */}
                            {watchFilingType === "Subsequent Filing" && (
                                <div className="hidden lg:block" />
                            )}
                        </div>

                        {/* FULL-WIDTH: Detailed fields BELOW the grid (for Case Initiation when "Yes" selected) */}
                        {watchFilingType === "Case Initiation" && showServiceSection && (
                            <ServiceAfterFilingSection form={form} showDetailsOnly={true} />
                        )}

                        {/* eServe Section for Subsequent Filing */}
                        {watchFilingType === "Subsequent Filing" && (
                            <Card className="p-6">
                                <div className="space-y-4">
                                    {/* eServe Case Participants Section */}
                                    <FormField
                                        control={form.control}
                                        name="eserveParticipants"
                                        render={({ field }) => (
                                            <FormItem className="space-y-3">
                                                <FormLabel className="flex items-center gap-2">
                                                    eServe Case Participants:
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                                                        </TooltipTrigger>
                                                        <TooltipContent className="max-w-md">
                                                            <p>CCP 1010.6 (a) A document may be served electronically in an action filed with the court as provided in this action, in accordance with rules adopted pursuant to subdivision (e).</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </FormLabel>
                                                <FormControl>
                                                    <RadioGroup
                                                        onValueChange={(value) => field.onChange(value === "yes")}
                                                        value={field.value ? "yes" : "no"}
                                                        className="flex flex-col space-y-2"
                                                    >
                                                        <div className="flex items-center space-x-2">
                                                            <RadioGroupItem value="yes" id="eserve-yes" />
                                                            <Label htmlFor="eserve-yes" className="font-normal cursor-pointer">
                                                                Yes
                                                            </Label>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <RadioGroupItem value="no" id="eserve-no" />
                                                            <Label htmlFor="eserve-no" className="font-normal cursor-pointer">
                                                                No
                                                            </Label>
                                                        </div>
                                                    </RadioGroup>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Automatically create Proof Section - only show if eServe is Yes */}
                                    {showEServeProof && (
                                        <FormField
                                            control={form.control}
                                            name="autoCreateProof"
                                            render={({ field }) => (
                                                <FormItem className="space-y-3 ml-6 border-l-2 border-muted pl-4">
                                                    <FormLabel className="flex items-center gap-2">
                                                        Automatically create Proof?
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                                                            </TooltipTrigger>
                                                            <TooltipContent className="max-w-xs">
                                                                <p>Select Yes to have a Proof of eService document automatically created and appended to your eFiling order.</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </FormLabel>
                                                    <FormControl>
                                                        <RadioGroup
                                                            onValueChange={(value) => field.onChange(value === "yes")}
                                                            value={field.value ? "yes" : "no"}
                                                            className="flex flex-col space-y-2"
                                                        >
                                                            <div className="flex items-center space-x-2">
                                                                <RadioGroupItem value="yes" id="proof-yes" />
                                                                <Label htmlFor="proof-yes" className="font-normal cursor-pointer">
                                                                    Yes
                                                                </Label>
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <RadioGroupItem value="no" id="proof-no" />
                                                                <Label htmlFor="proof-no" className="font-normal cursor-pointer">
                                                                    No
                                                                </Label>
                                                            </div>
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    )}
                                </div>
                            </Card>
                        )}


                        <div className="flex justify-between items-center">
                            <div className="flex gap-3">
                                <Button type="button" variant="outline" onClick={() => { }}>
                                    Back
                                </Button>
                                <Button type="button" onClick={onNext}>
                                    Continue to Case Info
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
                    </form>
                </Form>
            </TooltipProvider>

            <AlertDialog open={showLAModal} onOpenChange={setShowLAModal}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Continue with eFile or Court Filing</AlertDialogTitle>
                        <AlertDialogDescription className="space-y-4">
                            <p className="text-destructive font-semibold">
                                Los Angeles County courts REQUIRE electronic filing (eFiling) for CIVIL LIMITED & UNLIMITED (Non-Complex) CASES.
                            </p>
                            <p>
                                Do you want to submit an eFiling order or proceed with a Court Filing Order?
                            </p>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setContinueWithEfile(false)}>
                            Continue with Court Filing Order
                        </AlertDialogCancel>
                        <AlertDialogAction onClick={() => setContinueWithEfile(true)}>
                            Continue with eFile Order
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={showFederalModal} onOpenChange={setShowFederalModal}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Continue with eFiling?</AlertDialogTitle>
                        <AlertDialogDescription className="space-y-4">
                            <p className="text-destructive font-semibold">
                                Los Angeles County courts REQUIRE electronic filing (eFiling) for CIVIL LIMITED & UNLIMITED (Non-Complex) CASES.
                            </p>
                            <p>
                                Do you want to submit an eFiling order or proceed with a Court Filing Order?
                            </p>
                            <p className="text-sm text-muted-foreground">
                                For assistance, please call Customer Support at (888) 962-9696
                            </p>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => {
                            setShowFederalModal(false);
                            if (typeof window != "undefined") {
                                window.location.href = '/court-filing-order';
                            }
                        }}>
                            Continue with Court Filing Order
                        </AlertDialogCancel>
                        <AlertDialogAction onClick={() => {
                            setIsFederal(false);
                            setShowFederalModal(false);
                        }}>
                            Continue with eFile Order
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}

export default OrderInfoTab;