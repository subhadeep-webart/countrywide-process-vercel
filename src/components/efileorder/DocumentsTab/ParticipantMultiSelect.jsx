import { useState, useMemo } from "react";
import { Check, X, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export default function ParticipantMultiSelect({
  participants=[],
  selectedIds,
  onChange,
  label,
  helpText,
  placeholder = "Select participants..."
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const isComplete = selectedIds.length > 0;

  const filteredParticipants = useMemo(() => {
    if (!search) return participants;
    const searchLower = search.toLowerCase();
    return participants.filter((p) => {
      const name = p.organization_name || `${p.first_name || ""} ${p.last_name || ""}`;
      return name.toLowerCase().includes(searchLower) || 
             p.role.toLowerCase().includes(searchLower);
    });
  }, [participants, search]);

  const selectedParticipants = participants.filter((p) => selectedIds.includes(p.id));

  const handleToggle = (id) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredParticipants.map((p) => p.id);
    const newSelection = Array.from(new Set([...selectedIds, ...filteredIds]));
    onChange(newSelection);
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const handleRemove = (id) => {
    onChange(selectedIds.filter((selectedId) => selectedId !== id));
  };

  const getDisplayName = (participant) => {
    return participant.organization_name || 
           `${participant.first_name || ""} ${participant.last_name || ""}`.trim() ||
           "Unnamed Participant";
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
              {selectedIds.length > 0
                ? `${selectedIds.length} selected`
                : placeholder}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[400px] p-0" align="start">
          <div className="p-3 border-b space-y-2">
            <Input
              placeholder="Search participants..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9"
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSelectAllFiltered}
                className="h-7 text-xs flex-1"
              >
                Select All Filtered
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearAll}
                className="h-7 text-xs flex-1"
                disabled={selectedIds.length === 0}
              >
                Clear All
              </Button>
            </div>
          </div>
          
          <div className="max-h-[300px] overflow-y-auto p-2">
            {filteredParticipants.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                No participants found
              </div>
            ) : (
              <div className="space-y-1">
                {filteredParticipants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex items-center space-x-2 rounded-md px-2 py-2 hover:bg-accent cursor-pointer"
                    onClick={() => handleToggle(participant.id)}
                  >
                    <Checkbox
                      checked={selectedIds.includes(participant.id)}
                      onCheckedChange={() => handleToggle(participant.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">
                        {getDisplayName(participant)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {participant.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {selectedParticipants.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selectedParticipants.map((participant) => (
            <Badge key={participant.id} variant="secondary" className="gap-1">
              {getDisplayName(participant)}
              <X
                className="h-3 w-3 cursor-pointer hover:text-destructive"
                onClick={() => handleRemove(participant.id)}
              />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
