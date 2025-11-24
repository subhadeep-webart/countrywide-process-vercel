import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

export function CourtFeesTab({ efileOrderId, onNext, onBack }) {
    // const queryClient = useQueryClient();
    const [authorized, setAuthorized] = useState(false);
    const courtFees = [];

    //   useEffect(() => {
    //     if (order?.authorize_court_fees) {
    //       setAuthorized(true);
    //     }
    //   }, [order]);


    const totalFees = courtFees?.reduce((sum, fee) => sum + Number(fee.fee_amount), 0) || 0;

    const handleAuthorizationChange = (checked) => {
        setAuthorized(checked);
        // updateAuthorizationMutation.mutate(checked);
    };

    const handleNext = () => {
        if (!authorized) {
            toast({
                variant: "destructive",
                title: "Authorization Required",
                description: "Please authorize Countrywide Process to pay court fees before continuing.",
            });
            return;
        }
        onNext();
    };

    // if (isLoading) {
    //     return (
    //         <div className="flex items-center justify-center h-64">
    //             <Loader2 className="h-8 w-8 animate-spin text-primary" />
    //         </div>
    //     );
    // }

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader className="pb-2 pt-3">
                    <CardTitle className="text-lg">Court Fees</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 pt-2 pb-3">
                    <div className="border rounded-md">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="h-8 py-1.5">Document</TableHead>
                                    <TableHead className="h-8 py-1.5">Fee Name</TableHead>
                                    <TableHead className="text-center h-8 py-1.5">Parties</TableHead>
                                    <TableHead className="text-right h-8 py-1.5">Fee</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {courtFees?.map((fee) => (
                                    <TableRow key={fee.id} className="h-9">
                                        <TableCell className="py-1.5">{fee.document_name}</TableCell>
                                        <TableCell className="py-1.5">{fee.fee_name}</TableCell>
                                        <TableCell className="text-center py-1.5">{fee.parties}</TableCell>
                                        <TableCell className="text-right py-1.5">${fee.fee_amount.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                                {courtFees?.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground py-2.5 text-sm">
                                            No court fees calculated yet. Fees will be calculated automatically.
                                        </TableCell>
                                    </TableRow>
                                )}
                                <TableRow className="font-semibold bg-muted/50">
                                    <TableCell colSpan={3} className="text-right py-1.5">Total Estimated Court Fees:</TableCell>
                                    <TableCell className="text-right py-1.5">${totalFees.toFixed(2)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>

                    <div className="flex items-start space-x-2 p-2.5 border rounded-lg bg-muted/30">
                        <Checkbox
                            id="authorize-fees"
                            checked={authorized}
                            onCheckedChange={handleAuthorizationChange}
                        />
                        <div className="space-y-0.5 leading-none">
                            <Label
                                htmlFor="authorize-fees"
                                className="text-sm font-medium cursor-pointer"
                            >
                                Authorize Countrywide Process to pay court fees on your behalf
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                By checking this box, you authorize us to process the court filing fees listed above.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-between">
                <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={onBack}>
                        Back to Documents
                    </Button>
                    <Button
                        type="button"
                        onClick={handleNext}
                        disabled={!authorized}
                    >
                        Continue to Order Details
                    </Button>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                        toast({
                            title: "Draft Saved",
                            description: "Your progress has been saved.",
                        });
                    }}
                >
                    Save as Draft
                </Button>
            </div>
        </div>
    );
}
