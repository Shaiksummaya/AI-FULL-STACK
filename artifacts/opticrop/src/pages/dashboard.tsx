import { useUser } from "@clerk/react";
import { Link } from "wouter";
import { AppSidebar } from "@/components/app-sidebar";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Target, TrendingUp, Cloud, Droplets, Activity, Loader2, LogIn } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { formatDateTime } from "@/lib/utils";

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

export default function Dashboard() {
  const { isSignedIn, isLoaded } = useUser();
  const { data: summary, isLoading } = useGetDashboardSummary({
    query: { enabled: isLoaded && !!isSignedIn },
  });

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
            Please sign in to access your dashboard and start making crop predictions.
          </p>
          <Link href="/sign-in">
            <Button className="mt-6" data-testid="button-signin">Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-[100dvh]">
        <AppSidebar />
        <div className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="mb-8">
              <div className="h-8 w-48 animate-pulse rounded bg-muted" />
              <div className="mt-2 h-4 w-96 animate-pulse rounded bg-muted" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh]">
      <AppSidebar />
      <div className="flex-1 overflow-auto bg-background">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
            <p className="mt-1 text-muted-foreground">Your agricultural intelligence control center</p>
          </div>

          {/* Stats Grid */}
          <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                  <p className="mt-2 text-3xl font-bold text-foreground">{summary?.totalUsers || 0}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Predictions</p>
                  <p className="mt-2 text-3xl font-bold text-foreground">{summary?.totalPredictions || 0}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary/10">
                  <Target className="h-6 w-6 text-secondary" />
                </div>
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Model Accuracy</p>
                  <p className="mt-2 text-3xl font-bold text-foreground">{summary?.modelAccuracy.toFixed(1) || 0}%</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                  <TrendingUp className="h-6 w-6 text-accent" />
                </div>
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Weather Status</p>
                  <p className="mt-2 text-xl font-semibold text-foreground">{summary?.weather.condition || "Unknown"}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-4/10">
                  <Cloud className="h-6 w-6" style={{ color: "hsl(var(--chart-4))" }} />
                </div>
              </div>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Crop Distribution */}
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Crop Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={summary?.cropDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="crop" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {(summary?.cropDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Weather Widget */}
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Current Weather</h3>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">{summary?.weather.location || "Unknown Location"}</p>
                  <p className="mt-2 text-5xl font-bold text-foreground">{summary?.weather.temperature || 0}°C</p>
                  <p className="mt-1 text-lg text-muted-foreground">{summary?.weather.condition || "N/A"}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
                    <Droplets className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Humidity</p>
                      <p className="font-mono text-lg font-semibold text-foreground">{summary?.weather.humidity || 0}%</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
                    <Cloud className="h-5 w-5 text-secondary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Rainfall</p>
                      <p className="font-mono text-lg font-semibold text-foreground">{summary?.weather.rainfall || 0}mm</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Soil Health */}
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Soil Health Snapshot</h3>
              <div className="mb-4 flex items-center justify-between rounded-lg bg-muted/50 p-4">
                <div>
                  <p className="text-sm text-muted-foreground">Overall Status</p>
                  <p className="text-2xl font-bold text-foreground">{summary?.soilHealth.status || "Unknown"}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Health Score</p>
                  <p className="font-mono text-2xl font-bold text-primary">{summary?.soilHealth.score || 0}/100</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-border bg-card p-3">
                  <p className="text-xs text-muted-foreground">Nitrogen (N)</p>
                  <p className="font-mono text-lg font-semibold text-foreground">{summary?.soilHealth.nitrogen || 0}</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-3">
                  <p className="text-xs text-muted-foreground">Phosphorus (P)</p>
                  <p className="font-mono text-lg font-semibold text-foreground">{summary?.soilHealth.phosphorus || 0}</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-3">
                  <p className="text-xs text-muted-foreground">Potassium (K)</p>
                  <p className="font-mono text-lg font-semibold text-foreground">{summary?.soilHealth.potassium || 0}</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-3">
                  <p className="text-xs text-muted-foreground">pH Level</p>
                  <p className="font-mono text-lg font-semibold text-foreground">{summary?.soilHealth.ph || 0}</p>
                </div>
              </div>
            </Card>

            {/* Recent Activity */}
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Latest Activity</h3>
              <div className="space-y-3">
                {(summary?.latestActivities || []).slice(0, 6).map((activity, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-sm">
                    <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Activity className="h-3 w-3 text-primary" />
                    </div>
                    <p className="flex-1 text-muted-foreground">{activity}</p>
                  </div>
                ))}
                {(!summary?.latestActivities || summary.latestActivities.length === 0) && (
                  <p className="text-center text-sm text-muted-foreground">No recent activity</p>
                )}
              </div>
            </Card>
          </div>

          {/* Recent Predictions */}
          {summary?.recentPredictions && summary.recentPredictions.length > 0 && (
            <Card className="mt-6 p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Recent Predictions</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border text-left text-sm text-muted-foreground">
                      <th className="pb-3 font-medium">Crop</th>
                      <th className="pb-3 font-medium">Confidence</th>
                      <th className="pb-3 font-medium">Season</th>
                      <th className="pb-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recentPredictions.slice(0, 5).map((pred) => (
                      <tr key={pred.id} className="border-b border-border last:border-0">
                        <td className="py-3 font-medium text-foreground">{pred.recommendedCrop}</td>
                        <td className="py-3">
                          <span className="font-mono text-sm font-semibold text-primary">{pred.confidence.toFixed(1)}%</span>
                        </td>
                        <td className="py-3 text-sm text-muted-foreground">{pred.suitableSeason}</td>
                        <td className="py-3 text-sm text-muted-foreground">{formatDateTime(pred.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
