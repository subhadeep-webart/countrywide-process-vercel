"use client"
import { useState, useMemo } from "react";
import { Check, HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export default function AttorneySelect({
    attorneys,
    selectedId,
    onChange,
    label,
    helpText,
    placeholder = "Select attorney..."
}) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const isComplete = selectedId !== null;

    const filteredAttorneys = useMemo(() => {
        if (!search) return attorneys;
        const searchLower = search.toLowerCase();
        return attorneys.filter((a) => {
            const name = `${a.first_name} ${a.last_name}`;
            return name.toLowerCase().includes(searchLower) ||
                (a.firm_name && a.firm_name.toLowerCase().includes(searchLower)) ||
                a.bar_id.toLowerCase().includes(searchLower);
        });
    }, [attorneys, search]);

    const selectedAttorney = attorneys.find((a) => a.id === selectedId);

    const handleSelect = (id) => {
        onChange(id);
        setOpen(false);
    };

    const handleRemove = () => {
        onChange(null);
    };

    const getDisplayName = (attorney) => {
        return `${attorney.first_name} ${attorney.last_name}`;
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <label className="text-sm font-medium">
                    {label} <span className="text-destructive">*</span>
                </label>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{helpText}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        className={cn(
                            "w-full justify-start text-left font-normal border-2 transition-colors",
                            !isComplete && "border-red-500",
                            isComplete && "border-green-500"
                        )}
                    >
                        <span className="truncate">
                            {selectedAttorney ? getDisplayName(selectedAttorney) : placeholder}
                        </span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0" align="start">
                    <div className="p-3 border-b">
                        <Input
                            placeholder="Search attorneys..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="h-9"
                        />
                    </div>

                    <div className="max-h-[300px] overflow-y-auto p-2">
                        {filteredAttorneys.length === 0 ? (
                            <div className="py-6 text-center text-sm text-muted-foreground">
                                No attorneys found
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {filteredAttorneys.map((attorney) => (
                                    <div
                                        key={attorney.id}
                                        className="flex items-center space-x-2 rounded-md px-2 py-2 hover:bg-accent cursor-pointer"
                                        onClick={() => handleSelect(attorney.id)}
                                    >
                                        <Check
                                            className={cn(
                                                "h-4 w-4",
                                                selectedId === attorney.id ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium truncate">
                                                {getDisplayName(attorney)}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {attorney.firm_name && `${attorney.firm_name} • `}
                                                Bar #{attorney.bar_id} ({attorney.bar_state})
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </PopoverContent>
            </Popover>

            {selectedAttorney && (
                <Badge variant="secondary" className="gap-1">
                    {getDisplayName(selectedAttorney)}
                    {selectedAttorney.firm_name && ` • ${selectedAttorney.firm_name}`}
                    <X
                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                        onClick={handleRemove}
                    />
                </Badge>
            )}
        </div>
    );
}
