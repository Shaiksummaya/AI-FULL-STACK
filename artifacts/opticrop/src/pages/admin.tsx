import { useState } from "react";
import { useUser } from "@clerk/react";
import { Link } from "wouter";
import { AppSidebar } from "@/components/app-sidebar";
import {
  useGetCurrentUser,
  useGetAdminStats,
  useListAdminUsers,
  useListAdminPredictions,
  useListAdminMessages,
  useDeleteAdminUser,
  getListAdminUsersQueryKey,
} from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Users, Target, MessageSquare, TrendingUp, Trash2, Loader2, LogIn } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { formatDateTime } from "@/lib/utils";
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

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

export default function Admin() {
  const { isSignedIn, isLoaded } = useUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: currentUser } = useGetCurrentUser({ query: { enabled: isLoaded && !!isSignedIn } });
  const { data: stats, isLoading: statsLoading } = useGetAdminStats({ query: { enabled: isLoaded && !!isSignedIn && currentUser?.role === "admin" } });
  const { data: users, isLoading: usersLoading } = useListAdminUsers({ query: { enabled: isLoaded && !!isSignedIn && currentUser?.role === "admin" } });
  const { data: predictions, isLoading: predictionsLoading } = useListAdminPredictions({ query: { enabled: isLoaded && !!isSignedIn && currentUser?.role === "admin" } });
  const { data: messages, isLoading: messagesLoading } = useListAdminMessages({ query: { enabled: isLoaded && !!isSignedIn && currentUser?.role === "admin" } });
  const deleteUser = useDeleteAdminUser();
  const [deleteUserId, setDeleteUserId] = useState<number | null>(null);

  const handleDeleteUser = (id: number) => {
    deleteUser.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
          toast({
            title: "User deleted",
            description: "The user has been removed from the system",
          });
          setDeleteUserId(null);
        },
        onError: () => {
          toast({
            title: "Delete failed",
            description: "Could not delete the user",
            variant: "destructive",
          });
        },
      }
    );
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
            Please sign in to access the admin dashboard.
          </p>
          <Link href="/sign-in">
            <Button className="mt-6" data-testid="button-signin">Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (currentUser?.role !== "admin") {
    return (
      <div className="flex h-[100dvh]">
        <AppSidebar />
        <div className="flex flex-1 items-center justify-center bg-background p-8">
          <Card className="max-w-md p-8 text-center">
            <h2 className="text-2xl font-bold text-foreground">Access Denied</h2>
            <p className="mt-2 text-muted-foreground">You need administrator privileges to view this page</p>
          </Card>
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
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Admin Dashboard</h1>
            <p className="mt-1 text-muted-foreground">Platform overview and management</p>
          </div>

          {/* Stats Grid */}
          {statsLoading ? (
            <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : (
            <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                    <p className="mt-2 text-3xl font-bold text-foreground">{stats?.totalUsers || 0}</p>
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
                    <p className="mt-2 text-3xl font-bold text-foreground">{stats?.totalPredictions || 0}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary/10">
                    <Target className="h-6 w-6 text-secondary" />
                  </div>
                </div>
              </Card>
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Contact Messages</p>
                    <p className="mt-2 text-3xl font-bold text-foreground">{stats?.totalMessages || 0}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                    <MessageSquare className="h-6 w-6 text-accent" />
                  </div>
                </div>
              </Card>
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Model Accuracy</p>
                    <p className="mt-2 text-3xl font-bold text-foreground">{stats?.modelAccuracy.toFixed(1) || 0}%</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-4/10">
                    <TrendingUp className="h-6 w-6" style={{ color: "hsl(var(--chart-4))" }} />
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Predictions Per Crop Chart */}
          {!statsLoading && stats && (
            <Card className="mb-8 p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Predictions Per Crop</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.predictionsPerCrop}>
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
                    {stats.predictionsPerCrop.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Tabs */}
          <Tabs defaultValue="users" className="space-y-6">
            <TabsList>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="predictions">All Predictions</TabsTrigger>
              <TabsTrigger value="messages">Contact Messages</TabsTrigger>
            </TabsList>

            <TabsContent value="users">
              {usersLoading ? (
                <Card className="p-8">
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-16 animate-pulse rounded bg-muted" />
                    ))}
                  </div>
                </Card>
              ) : (
                <Card className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">ID</th>
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">Name</th>
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">Email</th>
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">Role</th>
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">Predictions</th>
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">Joined</th>
                          <th className="p-4 text-right text-sm font-medium text-muted-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users?.map((user) => (
                          <tr key={user.id} className="border-b border-border last:border-0" data-testid={`row-user-${user.id}`}>
                            <td className="p-4 font-mono text-sm text-muted-foreground">{user.id}</td>
                            <td className="p-4 font-medium text-foreground">{user.name || "—"}</td>
                            <td className="p-4 text-sm text-muted-foreground">{user.email}</td>
                            <td className="p-4">
                              <span
                                className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                                  user.role === "admin"
                                    ? "bg-primary/10 text-primary"
                                    : "bg-muted text-muted-foreground"
                                }`}
                              >
                                {user.role}
                              </span>
                            </td>
                            <td className="p-4 font-mono text-sm text-foreground">{user.predictionCount}</td>
                            <td className="p-4 text-sm text-muted-foreground">{formatDateTime(user.createdAt)}</td>
                            <td className="p-4 text-right">
                              {user.role !== "admin" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeleteUserId(user.id)}
                                  data-testid={`button-delete-user-${user.id}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="predictions">
              {predictionsLoading ? (
                <Card className="p-8">
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-16 animate-pulse rounded bg-muted" />
                    ))}
                  </div>
                </Card>
              ) : (
                <Card className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">ID</th>
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">Crop</th>
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">Confidence</th>
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">Season</th>
                          <th className="p-4 text-left text-sm font-medium text-muted-foreground">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {predictions?.slice(0, 50).map((pred) => (
                          <tr key={pred.id} className="border-b border-border last:border-0">
                            <td className="p-4 font-mono text-sm text-muted-foreground">{pred.id}</td>
                            <td className="p-4 font-medium text-foreground">{pred.recommendedCrop}</td>
                            <td className="p-4">
                              <span className="font-mono text-sm font-semibold text-primary">
                                {pred.confidence.toFixed(1)}%
                              </span>
                            </td>
                            <td className="p-4 text-sm text-muted-foreground">{pred.suitableSeason}</td>
                            <td className="p-4 text-sm text-muted-foreground">{formatDateTime(pred.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="messages">
              {messagesLoading ? (
                <Card className="p-8">
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-16 animate-pulse rounded bg-muted" />
                    ))}
                  </div>
                </Card>
              ) : messages && messages.length > 0 ? (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <Card key={msg.id} className="p-6">
                      <div className="mb-4 flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-foreground">{msg.subject}</h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            From {msg.name} ({msg.email})
                          </p>
                        </div>
                        <span className="text-sm text-muted-foreground">{formatDateTime(msg.createdAt)}</span>
                      </div>
                      <p className="text-muted-foreground">{msg.message}</p>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="flex min-h-[300px] items-center justify-center p-8">
                  <div className="text-center">
                    <MessageSquare className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                    <p className="text-muted-foreground">No contact messages yet</p>
                  </div>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Delete User Confirmation Dialog */}
      <AlertDialog open={deleteUserId !== null} onOpenChange={(open) => !open && setDeleteUserId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete user?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This user and all their predictions will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteUserId && handleDeleteUser(deleteUserId)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
