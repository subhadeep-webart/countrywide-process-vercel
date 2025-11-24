import { useForm } from "react-hook-form";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
// import { efileParticipantSchema, type EFileParticipantData } from "@/lib/efileValidations";
import { PARTY_ROLES, ORGANIZATION_TYPES, SUFFIX_OPTIONS } from "@/utils/efileutils";
import { INTERPRETER_LANGUAGES } from "@/utils/constant";
// import { supabase } from "@/integrations/supabase/client";
// import { useToast } from "@/hooks/use-toast";


export default function AddParticipantDialog({
    open,
    onOpenChange,
    efileOrderId,
    onSuccess
}) {
    //   const { toast } = useToast();

    const [hasAlternateNames, setHasAlternateNames] = useState(false);
    const [alternateNames, setAlternateNames] = useState([]);

    const form = useForm({
        // resolver: zodResolver(efileParticipantSchema),
        defaultValues: {
            partyType: "Person",
            role: "",
            email: "",
            isLeadClient: false,
            isGuardianAdLitem: false,
            isIncompetentPerson: false,
            isMinor: false,
            requiresInterpreter: false,
            interpreterLanguage: "",
            feeWaiverOnFile: false,
            isSelfRepresented: false,
            selfRepCountry: "United States",
            selfRepAddressLine1: "",
            selfRepCity: "",
            selfRepState: "",
            selfRepZip: "",
            selfRepPhone: "",
            selfRepEmail: "",
        },
    });

    const watchPartyType = form.watch("partyType");
    const watchIsLeadClient = form.watch("isLeadClient");
    const watchRequiresInterpreter = form.watch("requiresInterpreter");
    const watchIsSelfRepresented = form.watch("isSelfRepresented");

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="!max-w-4xl !max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Add Party</DialogTitle>
                    <DialogDescription>
                        Add a new participant to the case
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form className="space-y-6">
                        {/* Party Type */}
                        <FormField
                            control={form.control}
                            name="partyType"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Type</FormLabel>
                                    <FormControl>
                                        <RadioGroup
                                            onValueChange={field.onChange}
                                            value={field.value}
                                            className="flex space-x-4"
                                        >
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem value="Organization" id="org-type" />
                                                <Label htmlFor="org-type" className="font-normal cursor-pointer">
                                                    Organization
                                                </Label>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem value="Person" id="person-type" />
                                                <Label htmlFor="person-type" className="font-normal cursor-pointer">
                                                    Person
                                                </Label>
                                            </div>
                                        </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Name Fields */}
                        {watchPartyType === "Person" ? (
                            <div className="grid grid-cols-4 gap-4">
                                <FormField
                                    control={form.control}
                                    name="firstName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>First Name *</FormLabel>
                                            <FormControl>
                                                <Input {...field} placeholder="First name" />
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
                                            <FormLabel>Middle Name</FormLabel>
                                            <FormControl>
                                                <Input {...field} placeholder="Middle name" />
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
                                            <FormLabel>Last Name *</FormLabel>
                                            <FormControl>
                                                <Input {...field} placeholder="Last name" />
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
                                                    <SelectTrigger className={"w-full !h-10"}>
                                                        <SelectValue placeholder="Select" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent position="popper" sideOffset={5}>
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
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="organizationName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Organization Name *</FormLabel>
                                            <FormControl>
                                                <Input {...field} placeholder="Organization name" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="organizationType"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Type</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger className={"w-full !h-10"}>
                                                        <SelectValue placeholder="Select type" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent position="popper" sideOffset={5}>
                                                    {ORGANIZATION_TYPES.map((type) => (
                                                        <SelectItem key={type.value} value={type.value}>
                                                            {type.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        )}

                        {/* Role */}
                        <FormField
                            control={form.control}
                            name="role"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Role *</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger className={"w-full !h-10"}>
                                                <SelectValue placeholder="Select role" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent
                                            position="popper"
                                            sideOffset={5}
                                            className="max-h-[min(350px,var(--radix-select-content-available-height))]"
                                        >
                                            {PARTY_ROLES.map((role) => (
                                                <SelectItem key={role.value} value={role.value}>
                                                    {role.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Party Sub-Type */}
                        <div className="space-y-3">
                            <Label className="text-base font-medium">Party Sub-Type:</Label>
                            <div className="flex gap-6">
                                <FormField
                                    control={form.control}
                                    name="isGuardianAdLitem"
                                    render={({ field }) => (
                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    className={"rounded-full cursor-pointer"}
                                                />
                                            </FormControl>
                                            <Label className="font-normal cursor-pointer">
                                                Guardian Ad Litem
                                            </Label>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="isIncompetentPerson"
                                    render={({ field }) => (
                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    className={"rounded-full cursor-pointer"}
                                                />
                                            </FormControl>
                                            <Label className="font-normal cursor-pointer">
                                                Incompetent Person
                                            </Label>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="isMinor"
                                    render={({ field }) => (
                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    className={"rounded-full cursor-pointer"}
                                                />
                                            </FormControl>
                                            <Label className="font-normal cursor-pointer">
                                                Minor
                                            </Label>
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Has Alternate Names */}
                        <div className="space-y-3">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    checked={hasAlternateNames}
                                    onCheckedChange={(checked) => setHasAlternateNames(checked)}
                                    className={"rounded-full cursor-pointer"}
                                />
                                <Label className="font-normal cursor-pointer">
                                    Has Alternate Names
                                </Label>
                            </div>
                            {/* {hasAlternateNames && (
                                <AlternateNamesSection
                                    partyType={watchPartyType}
                                    value={alternateNames}
                                    onChange={setAlternateNames}
                                />
                            )} */}
                        </div>

                        {/* Billing Section */}
                        <div className="space-y-3">
                            <Label className="text-base font-medium">Billing:</Label>
                            <FormField
                                control={form.control}
                                name="isLeadClient"
                                render={({ field }) => (
                                    <FormItem className="flex items-center space-x-2 space-y-0">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                                className={"rounded-full cursor-pointer"}
                                            />
                                        </FormControl>
                                        <Label className="font-normal cursor-pointer">
                                            Lead Client
                                        </Label>
                                    </FormItem>
                                )}
                            />
                            {watchIsLeadClient && (
                                <FormField
                                    control={form.control}
                                    name="billingCode"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Billing Code</FormLabel>
                                            <FormControl>
                                                <Input {...field} placeholder="Enter billing code" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                        </div>

                        {/* Important Message */}
                        <Alert>
                            <AlertDescription>
                                {`Please ensure party information matches the Complaint. Examples: "John Doe, an Individual" or "Acme Company, a California Corporation"`}
                            </AlertDescription>
                        </Alert>

                        {/* Interpreter Section */}
                        <div className="space-y-3">
                            <FormField
                                control={form.control}
                                name="requiresInterpreter"
                                render={({ field }) => (
                                    <FormItem className="flex items-center space-x-2 space-y-0">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                                className={"rounded-full cursor-pointer"}
                                            />
                                        </FormControl>
                                        <Label className="font-normal cursor-pointer">
                                            Requires an Interpreter
                                        </Label>
                                    </FormItem>
                                )}
                            />

                            {watchRequiresInterpreter && (
                                <FormField
                                    control={form.control}
                                    name="interpreterLanguage"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Interpreter Language *</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select language" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {INTERPRETER_LANGUAGES.map((lang) => (
                                                        <SelectItem key={lang.value} value={lang.value}>
                                                            {lang.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                        </div>

                        <FormField
                            control={form.control}
                            name="feeWaiverOnFile"
                            render={({ field }) => (
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            className={"rounded-full cursor-pointer"}
                                        />
                                    </FormControl>
                                    <Label className="font-normal cursor-pointer">
                                        Fee Waiver on File
                                    </Label>
                                </FormItem>
                            )}
                        />

                        {/* Self-Represented Section */}
                        <div className="space-y-3">
                            <FormField
                                control={form.control}
                                name="isSelfRepresented"
                                render={({ field }) => (
                                    <FormItem className="flex items-center space-x-2 space-y-0">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                                className={"rounded-full cursor-pointer"}
                                            />
                                        </FormControl>
                                        <Label className="font-normal cursor-pointer">
                                            Is Self-Represented
                                        </Label>
                                    </FormItem>
                                )}
                            />

                            {watchIsSelfRepresented && (
                                <div className="space-y-4 pl-6 border-l-2 border-primary/20">
                                    <Label className="text-base font-medium">Self-Rep Info:</Label>

                                    <FormField
                                        control={form.control}
                                        name="selfRepCountry"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Country</FormLabel>
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="United States">United States</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="selfRepAddressLine1"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Address 1</FormLabel>
                                                <FormControl>
                                                    <Input {...field} placeholder="Street address" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="grid grid-cols-3 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="selfRepCity"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>City</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} placeholder="City" />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="selfRepState"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>State</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select state" />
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
                                            name="selfRepZip"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Zip</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} placeholder="Zip code" />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="selfRepPhone"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Phone</FormLabel>
                                                <FormControl>
                                                    <Input {...field} placeholder="Phone number" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="selfRepEmail"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl>
                                                    <Input {...field} type="email" placeholder="Email address" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">Save</Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
