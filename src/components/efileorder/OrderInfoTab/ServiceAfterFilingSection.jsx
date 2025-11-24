import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Plus, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


export default function ServiceAfterFilingSection({ form, showDetailsOnly = false }) {
    const serveAfterFiling = form.watch("serveAfterFiling") || false;
    const [advanceWitnessFees, setAdvanceWitnessFees] = useState(false);
    const [numberOfParties, setNumberOfParties] = useState(1);
    const [sameAddress, setSameAddress] = useState(false);
    const [parties, setParties] = useState([{
        id: "1",
        name: "",
        capacity: "",
        registeredAgent: "",
        address: "",
        type: "",
        isCollapsed: false
    }]);

    const handleAddParty = () => {
        if (parties.length < numberOfParties) {
            setParties([...parties, {
                id: Date.now().toString(),
                name: "",
                capacity: "",
                registeredAgent: "",
                address: "",
                type: "",
                isCollapsed: false
            }]);
        }
    };

    const handleRemoveParty = (id) => {
        setParties(parties.filter(party => party.id !== id));
    };

    const handleToggleCollapse = (id) => {
        setParties(parties.map(party => ({
            ...party,
            isCollapsed: party.id === id ? !party.isCollapsed : true
        })));
    };

    const handlePartyChange = (id, field, value) => {
        setParties(parties.map(party =>
            party.id === id ? { ...party, [field]: value } : party
        ));
    };

    const handleNumberOfPartiesChange = (value) => {
        const num = parseInt(value);
        setNumberOfParties(num);

        // Adjust parties array to match selected number
        if (num > parties.length) {
            const newParties = [...parties];
            for (let i = parties.length; i < num; i++) {
                newParties.push({
                    id: Date.now().toString() + i,
                    name: "",
                    capacity: "",
                    registeredAgent: "",
                    address: "",
                    type: "",
                    isCollapsed: true
                });
            }
            setParties(newParties);
        } else if (num < parties.length) {
            setParties(parties.slice(0, num));
        }
    };

    return (
        <Card className="p-6 space-y-6">
            {/* Show ONLY the question when showDetailsOnly is false */}
            {!showDetailsOnly && (
                <div>
                    <h3 className="text-lg font-semibold mb-4">Serve After Filing?</h3>
                    <RadioGroup
                        value={serveAfterFiling ? "yes" : "no"}
                        onValueChange={(value) => {
                            const isYes = value === "yes";
                            form.setValue("serveAfterFiling", isYes);
                        }}
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="yes" id="serve-yes" />
                            <Label htmlFor="serve-yes" className="font-normal cursor-pointer">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="no" id="serve-no" />
                            <Label htmlFor="serve-no" className="font-normal cursor-pointer">No</Label>
                        </div>
                    </RadioGroup>
                </div>
            )}

            {/* Show ONLY the detailed fields when showDetailsOnly is true AND serveAfterFiling is true */}
            {showDetailsOnly && serveAfterFiling && (
                <div className="space-y-6 border-l-4 border-primary pl-4">
                    <div className="space-y-4">
                        <div>
                            <Label>How many parties are being served? *</Label>
                            <Select value={numberOfParties.toString()} onValueChange={handleNumberOfPartiesChange}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select number of parties" />
                                </SelectTrigger>
                                <SelectContent
                                    position="popper"
                                    sideOffset={5}
                                    className="max-h-[min(300px,var(--radix-select-content-available-height))]"
                                >
                                    {Array.from({ length: 20 }, (_, i) => i + 1).map((num) => (
                                        <SelectItem key={num} value={num.toString()}>
                                            {num} {num === 1 ? "Party" : "Parties"}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {numberOfParties > 1 && (
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="same-address"
                                    checked={sameAddress}
                                    onCheckedChange={(checked) => setSameAddress(checked)}
                                />
                                <Label htmlFor="same-address" className="font-normal cursor-pointer">
                                    Check to serve all parties at the same address
                                </Label>
                            </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        {parties.map((party, index) => (
                            <Card key={party.id} className="p-4 space-y-4 border-2">
                                <div
                                    className="flex items-center justify-between cursor-pointer"
                                    onClick={() => handleToggleCollapse(party.id)}
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <div className="flex-1">
                                            <Label>Party(s) to Serve {index + 1} *</Label>
                                            <Input
                                                placeholder="Enter party name"
                                                value={party.name}
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    handlePartyChange(party.id, 'name', e.target.value);
                                                }}
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <Label>Capacity *</Label>
                                            <Input
                                                placeholder="Enter capacity"
                                                value={party.capacity}
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    handlePartyChange(party.id, 'capacity', e.target.value);
                                                }}
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <Label>Registered Agent</Label>
                                            <Input
                                                placeholder="Enter registered agent"
                                                value={party.registeredAgent}
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    handlePartyChange(party.id, 'registeredAgent', e.target.value);
                                                }}
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 ml-4">
                                        {parties.length > 1 && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleRemoveParty(party.id);
                                                }}
                                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        )}
                                        {party.isCollapsed ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
                                    </div>
                                </div>

                                {!party.isCollapsed && (
                                    <>
                                        {(!sameAddress || index === 0) && (
                                            <div className="border-t pt-4">
                                                <div className="grid grid-cols-[1fr_auto] gap-4 items-start">
                                                    <div>
                                                        <Label>Enter Business Name or Address *</Label>
                                                        <Input
                                                            placeholder="Start typing to search..."
                                                            value={party.address}
                                                            onChange={(e) => handlePartyChange(party.id, 'address', e.target.value)}
                                                        />
                                                        <p className="text-sm text-muted-foreground mt-1">
                                                            Google API will auto-detect Business or Residence
                                                        </p>
                                                    </div>
                                                    <div className="w-48">
                                                        <Label>Type</Label>
                                                        <Input
                                                            placeholder="Business or Residence"
                                                            value={party.type}
                                                            onChange={(e) => handlePartyChange(party.id, 'type', e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </Card>
                        ))}

                        {parties.length < numberOfParties && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleAddParty}
                                className="w-full border-2 border-dashed border-primary/50 text-primary hover:bg-primary/10"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Party
                            </Button>
                        )}
                    </div>

                    {sameAddress && numberOfParties > 1 && (
                        <Card className="p-4 bg-muted/50">
                            <div className="grid grid-cols-[1fr_auto] gap-4 items-start">
                                <div>
                                    <Label>Shared Address for All Parties *</Label>
                                    <Input
                                        placeholder="Start typing to search..."
                                    />
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Google API will auto-detect Business or Residence
                                    </p>
                                </div>
                                <div className="w-48">
                                    <Label>Type</Label>
                                    <Input
                                        placeholder="Business or Residence"
                                    />
                                </div>
                            </div>
                        </Card>
                    )}

                    <div className="grid grid-cols-3 gap-4 border-t pt-4">
                        <div>
                            <Label>Hearing Date</Label>
                            <Input type="date" />
                        </div>
                        <div>
                            <Label>Hearing Time</Label>
                            <Input type="time" />
                        </div>
                        <div>
                            <Label>Dept / Div</Label>
                            <Input placeholder="Enter department or division" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 border-t pt-4">
                        <div>
                            <h4 className="font-semibold mb-2">Advance Witness Fees?</h4>
                            <RadioGroup
                                value={advanceWitnessFees ? "yes" : "no"}
                                onValueChange={(value) => setAdvanceWitnessFees(value === "yes")}
                            >
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="yes" id="fees-yes" />
                                    <Label htmlFor="fees-yes" className="font-normal cursor-pointer">Yes</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="no" id="fees-no" />
                                    <Label htmlFor="fees-no" className="font-normal cursor-pointer">No</Label>
                                </div>
                            </RadioGroup>

                            {advanceWitnessFees && (
                                <div className="mt-4">
                                    <Label>Amount</Label>
                                    <Input type="number" placeholder="Enter amount" />
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label>Proof/Affidavit</Label>
                            <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                    <Checkbox id="file-proof" />
                                    <Label htmlFor="file-proof" className="font-normal cursor-pointer">
                                        File
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox id="notarize-proof" />
                                    <Label htmlFor="notarize-proof" className="font-normal cursor-pointer">
                                        Notarize
                                    </Label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <Label>Special Instructions</Label>
                        <Textarea
                            placeholder="Enter any special instructions..."
                            className="min-h-[100px]"
                        />
                    </div>
                </div>
            )}
        </Card>
    );
}
