"use client"
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";

export function BulkUploadProgress({ files, currentFile, totalFiles }) {
  const progress = (currentFile / totalFiles) * 100;

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium">
              Uploading Documents ({currentFile} of {totalFiles})
            </h3>
            <span className="text-sm text-muted-foreground">
              {Math.round(progress)}%
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="space-y-2 max-h-[200px] overflow-y-auto">
          {files.map((file, index) => (
            <div
              key={index}
              className="flex items-center gap-3 text-sm p-2 rounded-md hover:bg-accent/50 transition-colors"
            >
              {file.status === "pending" && (
                <div className="h-4 w-4 rounded-full border-2 border-muted" />
              )}
              {file.status === "uploading" && (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              )}
              {file.status === "success" && (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              )}
              {file.status === "error" && (
                <XCircle className="h-4 w-4 text-destructive" />
              )}
              
              <div className="flex-1 min-w-0">
                <p className="truncate">{file.fileName}</p>
                {file.error && (
                  <p className="text-xs text-destructive truncate">{file.error}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
