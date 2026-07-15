import { useState } from "react";
import { useUser } from "@clerk/react";
import { Link } from "wouter";
import { AppSidebar } from "@/components/app-sidebar";
import { useListPredictions, useDeletePrediction, getListPredictionsQueryKey } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Search, Download, Trash2, Loader2, LogIn } from "lucide-react";
import { formatDateTime, exportToCSV } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function History() {
  const { isSignedIn, isLoaded } = useUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [cropFilter, setCropFilter] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  
  const { data: predictions, isLoading } = useListPredictions(
    { search, crop: cropFilter },
    { query: { enabled: isLoaded && !!isSignedIn } }
  );
  const deletePrediction = useDeletePrediction();

  const handleDelete = (id: number) => {
    deletePrediction.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPredictionsQueryKey({ search, crop: cropFilter }) });
          toast({
            title: "Prediction deleted",
            description: "The prediction has been removed from your history",
          });
          setDeleteId(null);
        },
        onError: () => {
          toast({
            title: "Delete failed",
            description: "Could not delete the prediction",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleExport = () => {
    if (!predictions || predictions.length === 0) return;
    
    const exportData = predictions.map((p) => ({
      id: p.id,
      crop: p.recommendedCrop,
      confidence: p.confidence,
      season: p.suitableSeason,
      nitrogen: p.nitrogen,
      phosphorus: p.phosphorus,
      potassium: p.potassium,
      temperature: p.temperature,
      humidity: p.humidity,
      ph: p.ph,
      rainfall: p.rainfall,
      date: formatDateTime(p.createdAt),
    }));
    
    exportToCSV(exportData, `predictions-${Date.now()}.csv`);
    toast({
      title: "Export complete",
      description: `Exported ${exportData.length} predictions`,
    });
  };

  const uniqueCrops = Array.from(new Set(predictions?.map((p) => p.recommendedCrop) || []));

  if (!isLoaded) {
    return (
      <div className="flex h-[100dvh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-background px-4">
        <Card className="max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <LogIn className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Sign in required</h2>
          <p className="mt-2 text-muted-foreground">
            Please sign in to view your prediction history.
          </p>
          <Link href="/sign-in">
            <Button className="mt-6" data-testid="button-signin">Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh]">
      <AppSidebar />
      <div className="flex-1 overflow-auto bg-background">
        <div className="p-8">
          <div className="mb-8 flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Prediction History</h1>
              <p className="mt-1 text-muted-foreground">Review and manage your past crop predictions</p>
            </div>
            <Button onClick={handleExport} variant="outline" className="gap-2" data-testid="button-export">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>

          {/* Filters */}
          <Card className="mb-6 p-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search predictions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              <Select value={cropFilter} onValueChange={setCropFilter}>
                <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-crop">
                  <SelectValue placeholder="Filter by crop" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All crops</SelectItem>
                  {uniqueCrops.map((crop) => (
                    <SelectItem key={crop} value={crop}>
                      {crop}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </Card>

          {/* Predictions Table */}
          {isLoading ? (
            <Card className="p-8">
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded bg-muted" />
                ))}
              </div>
            </Card>
          ) : predictions && predictions.length > 0 ? (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="p-4 text-left text-sm font-medium text-muted-foreground">Crop</th>
                      <th className="p-4 text-left text-sm font-medium text-muted-foreground">Confidence</th>
                      <th className="p-4 text-left text-sm font-medium text-muted-foreground">Season</th>
                      <th className="p-4 text-left text-sm font-medium text-muted-foreground">N-P-K</th>
                      <th className="p-4 text-left text-sm font-medium text-muted-foreground">Temp / Humidity</th>
                      <th className="p-4 text-left text-sm font-medium text-muted-foreground">pH / Rainfall</th>
                      <th className="p-4 text-left text-sm font-medium text-muted-foreground">Date</th>
                      <th className="p-4 text-right text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {predictions.map((pred) => (
                      <tr key={pred.id} className="border-b border-border last:border-0" data-testid={`row-prediction-${pred.id}`}>
                        <td className="p-4">
                          <span className="font-semibold text-foreground">{pred.recommendedCrop}</span>
                        </td>
                        <td className="p-4">
                          <span className="font-mono text-sm font-semibold text-primary">
                            {pred.confidence.toFixed(1)}%
                          </span>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">{pred.suitableSeason}</td>
                        <td className="p-4">
                          <div className="font-mono text-xs text-muted-foreground">
                            {pred.nitrogen.toFixed(0)}-{pred.phosphorus.toFixed(0)}-{pred.potassium.toFixed(0)}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-mono text-xs text-muted-foreground">
                            {pred.temperature.toFixed(1)}°C / {pred.humidity.toFixed(0)}%
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-mono text-xs text-muted-foreground">
                            {pred.ph.toFixed(1)} / {pred.rainfall.toFixed(0)}mm
                          </div>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">{formatDateTime(pred.createdAt)}</td>
                        <td className="p-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteId(pred.id)}
                            data-testid={`button-delete-${pred.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : (
            <Card className="flex min-h-[400px] items-center justify-center p-8">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <Search className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">No predictions found</p>
                <p className="mt-1 text-sm text-muted-foreground">Try adjusting your search or filters</p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete prediction?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This prediction will be permanently removed from your history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
