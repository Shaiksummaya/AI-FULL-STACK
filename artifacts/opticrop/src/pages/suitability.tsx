import { useState } from "react";
import { useUser } from "@clerk/react";
import { Link } from "wouter";
import { AppSidebar } from "@/components/app-sidebar";
import { useListCrops, useAnalyzeSuitability } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, Leaf, Droplets, ThermometerSun, LogIn } from "lucide-react";
import type { SuitabilityResult } from "@workspace/api-client-react";

export default function Suitability() {
  const { isSignedIn, isLoaded } = useUser();
  const { toast } = useToast();
  const { data: crops, isLoading: cropsLoading } = useListCrops({
    query: { enabled: isLoaded && !!isSignedIn },
  });
  const analyzeSuitability = useAnalyzeSuitability();
  const [result, setResult] = useState<SuitabilityResult | null>(null);
  const [formData, setFormData] = useState({
    crop: "",
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    temperature: "",
    humidity: "",
    ph: "",
    rainfall: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      crop: formData.crop,
      nitrogen: Number(formData.nitrogen),
      phosphorus: Number(formData.phosphorus),
      potassium: Number(formData.potassium),
      temperature: Number(formData.temperature),
      humidity: Number(formData.humidity),
      ph: Number(formData.ph),
      rainfall: Number(formData.rainfall),
    };

    analyzeSuitability.mutate(
      { data },
      {
        onSuccess: (suitability) => {
          setResult(suitability);
          toast({
            title: "Analysis complete",
            description: `Suitability score: ${suitability.suitabilityScore.toFixed(1)}%`,
          });
        },
        onError: () => {
          toast({
            title: "Analysis failed",
            description: "Please check your inputs and try again",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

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
            Please sign in to access suitability analysis for your crops.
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
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Suitability Analysis</h1>
            <p className="mt-1 text-muted-foreground">
              Test how well a specific crop matches your soil and climate conditions
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Input Form */}
            <Card className="p-6">
              <h2 className="mb-6 text-xl font-semibold text-foreground">Select Crop & Enter Conditions</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <Label htmlFor="crop">Crop to Analyze</Label>
                  <Select value={formData.crop} onValueChange={(value) => handleChange("crop", value)} required>
                    <SelectTrigger id="crop" data-testid="select-crop">
                      <SelectValue placeholder="Choose a crop" />
                    </SelectTrigger>
                    <SelectContent>
                      {cropsLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading crops...
                        </SelectItem>
                      ) : (
                        crops?.map((crop) => (
                          <SelectItem key={crop.name} value={crop.name}>
                            {crop.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Leaf className="h-4 w-4" />
                    Soil Nutrients
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <Label htmlFor="nitrogen">Nitrogen (N)</Label>
                      <Input
                        id="nitrogen"
                        type="number"
                        step="0.01"
                        required
                        value={formData.nitrogen}
                        onChange={(e) => handleChange("nitrogen", e.target.value)}
                        data-testid="input-nitrogen"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phosphorus">Phosphorus (P)</Label>
                      <Input
                        id="phosphorus"
                        type="number"
                        step="0.01"
                        required
                        value={formData.phosphorus}
                        onChange={(e) => handleChange("phosphorus", e.target.value)}
                        data-testid="input-phosphorus"
                      />
                    </div>
                    <div>
                      <Label htmlFor="potassium">Potassium (K)</Label>
                      <Input
                        id="potassium"
                        type="number"
                        step="0.01"
                        required
                        value={formData.potassium}
                        onChange={(e) => handleChange("potassium", e.target.value)}
                        data-testid="input-potassium"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <ThermometerSun className="h-4 w-4" />
                    Climate Conditions
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="temperature">Temperature (°C)</Label>
                      <Input
                        id="temperature"
                        type="number"
                        step="0.01"
                        required
                        value={formData.temperature}
                        onChange={(e) => handleChange("temperature", e.target.value)}
                        data-testid="input-temperature"
                      />
                    </div>
                    <div>
                      <Label htmlFor="humidity">Humidity (%)</Label>
                      <Input
                        id="humidity"
                        type="number"
                        step="0.01"
                        required
                        value={formData.humidity}
                        onChange={(e) => handleChange("humidity", e.target.value)}
                        data-testid="input-humidity"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Droplets className="h-4 w-4" />
                    Soil Chemistry & Water
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="ph">pH Level</Label>
                      <Input
                        id="ph"
                        type="number"
                        step="0.01"
                        required
                        value={formData.ph}
                        onChange={(e) => handleChange("ph", e.target.value)}
                        data-testid="input-ph"
                      />
                    </div>
                    <div>
                      <Label htmlFor="rainfall">Rainfall (mm)</Label>
                      <Input
                        id="rainfall"
                        type="number"
                        step="0.01"
                        required
                        value={formData.rainfall}
                        onChange={(e) => handleChange("rainfall", e.target.value)}
                        data-testid="input-rainfall"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2"
                  disabled={analyzeSuitability.isPending}
                  data-testid="button-analyze"
                >
                  {analyzeSuitability.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Analyze Suitability
                    </>
                  )}
                </Button>
              </form>
            </Card>

            {/* Results */}
            <div>
              {result ? (
                <div className="space-y-6">
                  <Card className="border-secondary/20 bg-secondary/5 p-6">
                    <div className="mb-4">
                      <p className="text-sm font-medium text-muted-foreground">Analyzing</p>
                      <h2 className="mt-1 text-4xl font-bold text-foreground">{result.crop}</h2>
                    </div>
                    <div className="grid gap-3">
                      <div className="rounded-lg bg-card p-4">
                        <p className="text-xs font-medium text-muted-foreground">Overall Suitability</p>
                        <p className="mt-1 font-mono text-3xl font-bold text-secondary">
                          {result.suitabilityScore.toFixed(1)}%
                        </p>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-lg bg-card p-3">
                          <p className="text-xs font-medium text-muted-foreground">Soil Compatibility</p>
                          <p className="mt-1 font-mono text-xl font-semibold text-foreground">
                            {result.soilCompatibility.toFixed(1)}%
                          </p>
                        </div>
                        <div className="rounded-lg bg-card p-3">
                          <p className="text-xs font-medium text-muted-foreground">Climate Compatibility</p>
                          <p className="mt-1 font-mono text-xl font-semibold text-foreground">
                            {result.climateCompatibility.toFixed(1)}%
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <h3 className="mb-3 text-lg font-semibold text-foreground">Expected Productivity</h3>
                    <p className="text-muted-foreground">{result.expectedProductivity}</p>
                  </Card>

                  <Card className="p-6">
                    <h3 className="mb-3 text-lg font-semibold text-foreground">Improvement Suggestions</h3>
                    {result.suggestions.length > 0 ? (
                      <ul className="space-y-2">
                        {result.suggestions.map((suggestion, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-muted-foreground">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted-foreground">Your conditions are well-suited for this crop.</p>
                    )}
                  </Card>
                </div>
              ) : (
                <Card className="flex min-h-[400px] items-center justify-center p-6">
                  <div className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                      <CheckCircle2 className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">Select a crop and analyze its suitability</p>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
