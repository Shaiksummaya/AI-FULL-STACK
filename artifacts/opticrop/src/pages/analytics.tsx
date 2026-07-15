import { useUser } from "@clerk/react";
import { Link } from "wouter";
import { AppSidebar } from "@/components/app-sidebar";
import { useGetAnalytics } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, LogIn } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export default function Analytics() {
  const { isSignedIn, isLoaded } = useUser();
  const { data: analytics, isLoading } = useGetAnalytics({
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
            Please sign in to access analytics and model performance insights.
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
            <div className="h-8 w-48 animate-pulse rounded bg-muted" />
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-96 animate-pulse rounded-xl bg-muted" />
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
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Analytics</h1>
            <p className="mt-1 text-muted-foreground">
              Model performance, feature importance, and dataset insights
            </p>
          </div>

          {/* Model Performance */}
          <div className="mb-6 grid gap-6 sm:grid-cols-2">
            <Card className="p-6">
              <div className="mb-2 flex items-baseline gap-2">
                <h3 className="text-lg font-semibold text-foreground">Best Model</h3>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  Current
                </span>
              </div>
              <p className="text-3xl font-bold text-foreground">{analytics?.bestModel}</p>
              <p className="mt-1 font-mono text-sm text-muted-foreground">
                Accuracy: {analytics?.modelAccuracy.toFixed(2)}%
              </p>
            </Card>
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">NPK Averages</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Nitrogen</p>
                  <p className="font-mono text-xl font-bold text-foreground">
                    {analytics?.npkAverages.nitrogen.toFixed(1)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Phosphorus</p>
                  <p className="font-mono text-xl font-bold text-foreground">
                    {analytics?.npkAverages.phosphorus.toFixed(1)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Potassium</p>
                  <p className="font-mono text-xl font-bold text-foreground">
                    {analytics?.npkAverages.potassium.toFixed(1)}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Model Comparison */}
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Model Accuracy Comparison</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics?.modelComparison || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="model" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [`${value.toFixed(2)}%`, "Accuracy"]}
                  />
                  <Bar dataKey="accuracy" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Feature Importance */}
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Feature Importance</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics?.featureImportance || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis dataKey="feature" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={100} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [value.toFixed(4), "Importance"]}
                  />
                  <Bar dataKey="importance" fill="hsl(var(--secondary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Crop Distribution */}
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Crop Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics?.cropDistribution || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {(analytics?.cropDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Card>

            {/* Temperature Distribution */}
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Temperature Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics?.temperatureDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="bucket" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Rainfall Distribution */}
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Rainfall Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics?.rainfallDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="bucket" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Correlation Heatmap Table */}
            <Card className="p-6 lg:col-span-2">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Feature Correlation Matrix</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="p-2 text-left font-medium text-muted-foreground">Features</th>
                      {Array.from(
                        new Set(analytics?.correlationHeatmap?.map((c) => c.featureY) || [])
                      ).map((feature) => (
                        <th key={feature} className="p-2 text-center font-medium text-muted-foreground">
                          {feature}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from(
                      new Set(analytics?.correlationHeatmap?.map((c) => c.featureX) || [])
                    ).map((featureX) => (
                      <tr key={featureX} className="border-b border-border">
                        <td className="p-2 font-medium text-foreground">{featureX}</td>
                        {Array.from(
                          new Set(analytics?.correlationHeatmap?.map((c) => c.featureY) || [])
                        ).map((featureY) => {
                          const cell = analytics?.correlationHeatmap?.find(
                            (c) => c.featureX === featureX && c.featureY === featureY
                          );
                          const value = cell?.correlation || 0;
                          const intensity = Math.abs(value);
                          const color =
                            value > 0
                              ? `rgba(var(--primary-rgb, 209 98 64), ${intensity})`
                              : `rgba(var(--secondary-rgb, 130 136 98), ${intensity})`;
                          return (
                            <td
                              key={featureY}
                              className="p-2 text-center font-mono text-xs"
                              style={{ backgroundColor: color }}
                            >
                              {value.toFixed(2)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
