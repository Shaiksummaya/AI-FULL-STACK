import { useState } from "react";
import { useUser } from "@clerk/react";
import { Link } from "wouter";
import { AppSidebar } from "@/components/app-sidebar";
import { useCreatePrediction } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, Leaf, Droplets, ThermometerSun, LogIn } from "lucide-react";
import type { Prediction } from "@workspace/api-client-react";

export default function Predict() {
  const { isSignedIn, isLoaded } = useUser();
  const { toast } = useToast();
  const createPrediction = useCreatePrediction();
  const [result, setResult] = useState<Prediction | null>(null);
  const [formData, setFormData] = useState({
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
      nitrogen: Number(formData.nitrogen),
      phosphorus: Number(formData.phosphorus),
      potassium: Number(formData.potassium),
      temperature: Number(formData.temperature),
      humidity: Number(formData.humidity),
      ph: Number(formData.ph),
      rainfall: Number(formData.rainfall),
    };

    createPrediction.mutate(
      { data },
      {
        onSuccess: (prediction) => {
          setResult(prediction);
          toast({
            title: "Prediction complete",
            description: `Recommended crop: ${prediction.recommendedCrop}`,
          });
        },
        onError: () => {
          toast({
            title: "Prediction failed",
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
            Please sign in to access crop prediction and recommendations.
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
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Crop Recommendation</h1>
            <p className="mt-1 text-muted-foreground">
              Enter your soil and climate conditions to get AI-powered crop recommendations
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Input Form */}
            <Card className="p-6">
              <h2 className="mb-6 text-xl font-semibold text-foreground">Input Conditions</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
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
                  disabled={createPrediction.isPending}
                  data-testid="button-predict"
                >
                  {createPrediction.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Get Recommendation
                    </>
                  )}
                </Button>
              </form>
            </Card>

            {/* Results */}
            <div>
              {result ? (
                <div className="space-y-6">
                  <Card className="border-primary/20 bg-primary/5 p-6">
                    <div className="mb-4 flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Recommended Crop</p>
                        <h2 className="mt-1 text-4xl font-bold text-foreground">{result.recommendedCrop}</h2>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-muted-foreground">Confidence</p>
                        <p className="mt-1 font-mono text-3xl font-bold text-primary">{result.confidence.toFixed(1)}%</p>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg bg-card p-3">
                        <p className="text-xs font-medium text-muted-foreground">Season</p>
                        <p className="mt-1 font-medium text-foreground">{result.suitableSeason}</p>
                      </div>
                      <div className="rounded-lg bg-card p-3">
                        <p className="text-xs font-medium text-muted-foreground">Water Requirement</p>
                        <p className="mt-1 font-medium text-foreground">{result.waterRequirement}</p>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <h3 className="mb-3 text-lg font-semibold text-foreground">Fertilizer Suggestion</h3>
                    <p className="text-muted-foreground">{result.fertilizerSuggestion}</p>
                  </Card>

                  <Card className="p-6">
                    <h3 className="mb-3 text-lg font-semibold text-foreground">Cultivation Tips</h3>
                    <p className="text-muted-foreground">{result.cultivationTips}</p>
                  </Card>

                  <Card className="p-6">
                    <h3 className="mb-3 text-lg font-semibold text-foreground">Expected Yield</h3>
                    <p className="text-muted-foreground">{result.expectedYield}</p>
                  </Card>

                  <Card className="p-6">
                    <h3 className="mb-3 text-lg font-semibold text-foreground">Recommended Farming Practices</h3>
                    <p className="text-muted-foreground">{result.farmingPractices}</p>
                  </Card>
                </div>
              ) : (
                <Card className="flex min-h-[400px] items-center justify-center p-6">
                  <div className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                      <Sparkles className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">Enter your conditions and get a recommendation</p>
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
