"use client"
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
// import { useToast } from "@/hooks/use-toast";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { supabase } from "@/integrations/supabase/client";
import { AlertCircle, Save, ExternalLink, Plus, X, FileText } from "lucide-react";
import { format, addHours } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function OrderDetailsTab({ efileOrderId, onBack }) {
    // const { toast } = useToast();
    // const queryClient = useQueryClient();

    const [messageToClerk, setMessageToClerk] = useState("");
    const [internalReference, setInternalReference] = useState("");
    const [filingOption, setFilingOption] = useState("standard");
    const [additionalNotifyUsers, setAdditionalNotifyUsers] = useState([]);
    const [showAddUserDialog, setShowAddUserDialog] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState("");

    const order = {};

    const accountUsers = [];
    const courtFees = [];
    const documentsCount = 0;

    // Calculate fees
    const totalCourtFees = courtFees?.reduce((sum, fee) => sum + Number(fee.fee_amount), 0) || 0;
    const convenienceFee = order?.convenience_fee || 3.50;
    const courtTransactionFee = order?.court_transaction_fee || 2.25;
    const courtEfilingFee = order?.court_efiling_fee || 9.95;
    const paymentProcessingFee = order?.payment_processing_fee || 0.00;

    const subtotalCourtFees = totalCourtFees + convenienceFee + courtTransactionFee;
    const efilingTotal = subtotalCourtFees + courtEfilingFee + paymentProcessingFee;

    // Calculate filing deadline (24 hours from now)
    const filingDeadline = addHours(new Date(), 24);

    const handleSubmit = () => {
        if (!order?.authorize_court_fees) {
            toast({
                variant: "destructive",
                title: "Authorization Required",
                description: "Please authorize court fees before submitting.",
            });
            return;
        }

        if (documentsCount === 0) {
            toast({
                variant: "destructive",
                title: "Documents Required",
                description: "Please upload at least one document before submitting.",
            });
            return;
        }

        // submitOrderMutation.mutate();
    };

    const contactName = order?.accounts?.primary_contact_first_name && order?.accounts?.primary_contact_last_name
        ? `${order.accounts.primary_contact_first_name} ${order.accounts.primary_contact_last_name}`
        : "Primary Contact";

    const handleAddUser = () => {
        if (selectedUserId && !additionalNotifyUsers.includes(selectedUserId)) {
            setAdditionalNotifyUsers([...additionalNotifyUsers, selectedUserId]);
            setSelectedUserId("");
            setShowAddUserDialog(false);
        }
    };

    const handleRemoveUser = (userId) => {
        setAdditionalNotifyUsers(additionalNotifyUsers.filter(id => id !== userId));
    };

    const getUserName = (userId) => {
        const user = accountUsers?.find(u => u.id === userId);
        return user ? `${user.first_name} ${user.last_name}` : "Unknown User";
    };

    const getUserEmail = (userId) => {
        const user = accountUsers?.find(u => u.id === userId);
        return user?.email || "";
    };

    return (
        <div className="space-y-6">
            {/* Warning Banner */}
            <Alert className="border-orange-500 bg-orange-50">
                <AlertCircle className="h-5 w-5 text-orange-600" />
                <AlertDescription className="text-orange-900 font-medium">
                    Your document(s) will be scheduled for Clerk review within 24 hours
                </AlertDescription>
            </Alert>

            {/* Filing Options */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Filing Options</CardTitle>
                    <CardDescription className="text-xs">Select your preferred filing option</CardDescription>
                </CardHeader>
                <CardContent>
                    <RadioGroup value={filingOption} onValueChange={setFilingOption}>
                        <div className="flex items-start space-x-3 p-4 border rounded-lg bg-muted/30">
                            <RadioGroupItem value="standard" id="standard" className="mt-1" />
                            <div className="flex-1">
                                <Label htmlFor="standard" className="font-semibold cursor-pointer">
                                    eFile by {format(filingDeadline, "h:mm a 'on' EEEE, MMMM d, yyyy")} for ${courtEfilingFee.toFixed(2)} (Court eFiling)
                                </Label>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Standard filing with clerk review. Your documents will be processed within 24 hours.
                                </p>
                            </div>
                        </div>
                    </RadioGroup>
                    <p className="text-xs text-muted-foreground mt-2">
                        * Filing deadline is estimated. Actual filing time may vary based on court availability.
                    </p>
                </CardContent>
            </Card>

            {/* Fee Summary */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Fee Summary</CardTitle>
                    <CardDescription className="text-xs">Review all charges for this filing</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 pt-2 pb-3">
                    <div className="border rounded-md">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="h-8 py-1.5">Description</TableHead>
                                    <TableHead className="text-right h-8 py-1.5">Amount</TableHead>
                                    <TableHead className="text-right h-8 py-1.5">Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {courtFees?.map((fee) => (
                                    <TableRow key={fee.id} className="h-9">
                                        <TableCell className="py-1.5">{fee.fee_name}</TableCell>
                                        <TableCell className="text-right py-1.5">${fee.fee_amount.toFixed(2)}</TableCell>
                                        <TableCell className="text-right py-1.5">${fee.fee_amount.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                                <TableRow className="h-9">
                                    <TableCell className="py-1.5">Convenience Fee</TableCell>
                                    <TableCell className="text-right py-1.5">${convenienceFee.toFixed(2)}</TableCell>
                                    <TableCell className="text-right py-1.5">${convenienceFee.toFixed(2)}</TableCell>
                                </TableRow>
                                <TableRow className="h-9">
                                    <TableCell className="py-1.5">Court Transaction Fee</TableCell>
                                    <TableCell className="text-right py-1.5">${courtTransactionFee.toFixed(2)}</TableCell>
                                    <TableCell className="text-right py-1.5">${courtTransactionFee.toFixed(2)}</TableCell>
                                </TableRow>
                                <TableRow className="font-semibold bg-muted/50">
                                    <TableCell colSpan={2} className="text-right py-1.5">Total Estimated Court Fees:</TableCell>
                                    <TableCell className="text-right py-1.5">${subtotalCourtFees.toFixed(2)}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell colSpan={3} className="py-2"></TableCell>
                                </TableRow>
                                <TableRow className="h-9">
                                    <TableCell className="py-1.5">Court eFiling</TableCell>
                                    <TableCell className="text-right py-1.5">${courtEfilingFee.toFixed(2)}</TableCell>
                                    <TableCell className="text-right py-1.5">${courtEfilingFee.toFixed(2)}</TableCell>
                                </TableRow>
                                <TableRow className="h-9">
                                    <TableCell className="py-1.5">Payment Processing Fee</TableCell>
                                    <TableCell className="text-right py-1.5">${paymentProcessingFee.toFixed(2)}</TableCell>
                                    <TableCell className="text-right py-1.5">${paymentProcessingFee.toFixed(2)}</TableCell>
                                </TableRow>
                                <TableRow className="font-bold bg-primary/10 text-lg">
                                    <TableCell colSpan={2} className="py-1.5">eFiling Total:</TableCell>
                                    <TableCell className="text-right py-1.5">${efilingTotal.toFixed(2)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Message to Court Clerk */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Message to Court Clerk</CardTitle>
                    <CardDescription className="text-xs">Optional message or special instructions</CardDescription>
                </CardHeader>
                <CardContent>
                    <Textarea
                        placeholder="Enter any special instructions or messages for the court clerk..."
                        value={messageToClerk}
                        onChange={(e) => setMessageToClerk(e.target.value)}
                        rows={4}
                    />
                </CardContent>
            </Card>

            {/* Notifications and Internal Reference (Side by Side) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Notifications */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Notifications</CardTitle>
                        <CardDescription className="text-xs">Who will receive order updates</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex items-center justify-between p-2 border rounded bg-muted/30">
                            <span className="text-sm">
                                <a href={`mailto:${order?.accounts?.primary_contact_email}`} className="text-primary hover:underline inline-flex items-center gap-1">
                                    {contactName}
                                    <ExternalLink className="h-3 w-3" />
                                </a>
                            </span>
                        </div>

                        {additionalNotifyUsers.map((userId) => (
                            <div key={userId} className="flex items-center justify-between p-2 border rounded">
                                <span className="text-sm">
                                    <a href={`mailto:${getUserEmail(userId)}`} className="text-primary hover:underline inline-flex items-center gap-1">
                                        {getUserName(userId)}
                                        <ExternalLink className="h-3 w-3" />
                                    </a>
                                </span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={() => handleRemoveUser(userId)}
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            </div>
                        ))}

                        <Button
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() => setShowAddUserDialog(true)}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add User
                        </Button>
                    </CardContent>
                </Card>

                {/* Internal Reference Number */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Internal Reference Number</CardTitle>
                        <CardDescription className="text-xs">Optional reference for your records</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Input
                            placeholder="Enter internal reference number..."
                            value={internalReference}
                            onChange={(e) => setInternalReference(e.target.value)}
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Payment Method */}
            <div>
                <h3 className="text-base font-semibold mb-3">Payment Method:</h3>
                <div className="inline-flex items-start gap-3 p-4 border rounded-lg bg-background max-w-2xl">
                    <FileText className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                        <div className="font-semibold">
                            {order?.accounts?.name}#{order?.accounts?.account_number}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                            Credit Terms: Your account will be billed for this order
                        </div>
                    </div>
                </div>
            </div>

            {/* Terms of Service */}
            <Card>
                <CardContent className="pt-4 pb-4">
                    <p className="text-sm text-muted-foreground">
                        Pursuant to CRC 2.251(b)(1)(C), I have no knowledge that the documents I intend to electronically file are subject
                        to disclosure restrictions by court order or under statute. By submitting this order, you agree to our{" "}
                        <a href="#" className="text-primary hover:underline inline-flex items-center gap-1">
                            Terms of Service
                            <ExternalLink className="h-3 w-3" />
                        </a>.
                    </p>
                </CardContent>
            </Card>

            <Separator />

            {/* Action Buttons */}
            <div className="flex justify-between items-center pb-6">
                <div className="flex gap-3">
                    <Button type="button" variant="outline" onClick={onBack}>
                        Back to Court Fees
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        // disabled={submitOrderMutation.isPending || !order?.authorize_court_fees}
                        size="lg"
                        className="px-8"
                    >
                        {"Submit eFiling Order"}
                    </Button>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    // onClick={() => saveDraftMutation.mutate()}
                    // disabled={saveDraftMutation.isPending}
                >
                    <Save className="h-4 w-4 mr-2" />
                    Save as Draft
                </Button>
            </div>

            {/* Add User Dialog */}
            <Dialog open={showAddUserDialog} onOpenChange={setShowAddUserDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Notification User</DialogTitle>
                        <DialogDescription>
                            Select another user from the same account to receive notifications for this order.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="user-select">Select User</Label>
                            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                                <SelectTrigger id="user-select" className={"w-full !h-10"}>
                                    <SelectValue placeholder="Choose a user..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {accountUsers
                                        ?.filter(user => !additionalNotifyUsers.includes(user.id))
                                        .map((user) => (
                                            <SelectItem key={user.id} value={user.id}>
                                                {user.first_name} {user.last_name} ({user.email})
                                            </SelectItem>
                                        ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddUserDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddUser} disabled={!selectedUserId}>
                            Add User
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
