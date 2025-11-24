"use client"
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Check, ChevronsUpDown, Upload, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function DocumentTypeSelector({
    value,
    onChange,
    disabled = false,
    hideBulkUpload = false,
}) {
    const [open, setOpen] = useState(false);
    const [documentTypes, setDocumentTypes] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");


    const selectedType = useMemo(() => {
        if (value === "BULK_UPLOAD") {
            return { id: "BULK_UPLOAD", name: "Bulk Document Upload", is_lead_document_eligible: false };
        }
        return documentTypes.find((type) => type.id === value);
    }, [value, documentTypes]);

    const allOptions = useMemo(() => {
        if (hideBulkUpload) {
            return documentTypes;
        }
        return [
            { id: "BULK_UPLOAD", name: "Bulk Document Upload", is_lead_document_eligible: false },
            ...documentTypes,
        ];
    }, [documentTypes, hideBulkUpload]);

    const filteredOptions = useMemo(() => {
        if (!searchQuery) return allOptions;

        const query = searchQuery.toLowerCase();
        return allOptions.filter((type) =>
            type.name.toLowerCase().includes(query)
        );
    }, [allOptions, searchQuery]);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                    disabled={disabled}
                >
                    {selectedType ? (
                        <span className="flex items-center gap-2">
                            {value === "BULK_UPLOAD" ? (
                                <Upload className="h-4 w-4" />
                            ) : selectedType.is_lead_document_eligible ? (
                                <Star className="h-4 w-4 text-yellow-500" />
                            ) : null}
                            {selectedType.name}
                        </span>
                    ) : (
                        "Select document type..."
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-[400px] p-0"
                align="start"
                onWheel={(e) => {
                    // Allow native scrolling by preventing Command from interfering
                    e.stopPropagation();
                }}
            >
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder="Search document types..."
                        value={searchQuery}
                        onValueChange={setSearchQuery}
                    />
                    <CommandList
                        className="max-h-[300px] overflow-y-auto overscroll-contain"
                        style={{
                            scrollBehavior: 'smooth',
                            WebkitOverflowScrolling: 'touch'
                        }}
                    >
                        <CommandEmpty>
                            <div className="py-6 text-center">
                                <p className="text-sm text-muted-foreground">
                                    No document type found for "{searchQuery}"
                                </p>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Try a different search term or check your case category
                                </p>
                            </div>
                        </CommandEmpty>
                        <CommandGroup>
                            {filteredOptions.map((type) => (
                                <CommandItem
                                    key={type.id}
                                    value={type.name}
                                    onSelect={() => {
                                        onChange(
                                            type.id,
                                            type.name,
                                            type.is_lead_document_eligible || false
                                        );
                                        setOpen(false);
                                        setSearchQuery("");
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            value === type.id ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    <span className="flex items-center gap-2 flex-1">
                                        {type.id === "BULK_UPLOAD" ? (
                                            <Upload className="h-4 w-4 text-muted-foreground" />
                                        ) : type.is_lead_document_eligible ? (
                                            <Star className="h-4 w-4 text-yellow-500" />
                                        ) : null}
                                        {type.name}
                                    </span>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
