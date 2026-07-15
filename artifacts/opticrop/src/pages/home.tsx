import { Link } from "wouter";
import { Target, Sprout, BarChart3, Brain, Leaf, TrendingUp, Users, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Home() {
  return (
    <div className="min-h-[100dvh] bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <img src={`${window.location.origin}${basePath}/logo.png`} alt="OptiCrop" className="h-8 w-8" />
            <span className="text-xl font-bold tracking-tight text-foreground">OptiCrop</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/sign-in">
              <Button variant="ghost" data-testid="button-signin">Sign In</Button>
            </Link>
            <Link href="/sign-up">
              <Button data-testid="button-signup">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-card/30 to-background px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-5xl font-bold leading-tight tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              Choose the right crop with confidence
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground sm:text-xl">
              AI-powered agricultural platform combining soil science, climate data, and machine learning to help farmers, researchers, and policymakers make informed crop selection decisions.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link href="/sign-up">
                <Button size="lg" className="gap-2" data-testid="button-hero-start">
                  Start Analyzing <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" data-testid="button-hero-contact">Contact Us</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-border px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Precision agriculture meets data science
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Make decisions backed by real soil science and validated machine learning models
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-card-border bg-card p-8 transition-shadow hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-card-foreground">Crop Recommendation</h3>
              <p className="text-muted-foreground">
                Enter your soil and climate conditions to get instant AI-powered crop recommendations with confidence scores and cultivation guidance.
              </p>
            </div>
            <div className="rounded-xl border border-card-border bg-card p-8 transition-shadow hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary/10">
                <Sprout className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-card-foreground">Suitability Analysis</h3>
              <p className="text-muted-foreground">
                Test specific crops against your conditions. Get detailed compatibility scores, productivity estimates, and targeted improvement suggestions.
              </p>
            </div>
            <div className="rounded-xl border border-card-border bg-card p-8 transition-shadow hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                <BarChart3 className="h-6 w-6 text-accent" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-card-foreground">Rich Analytics</h3>
              <p className="text-muted-foreground">
                Visualize model performance, feature importance, crop distributions, and environmental patterns across your prediction history.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-b border-border px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              How OptiCrop works
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              A transparent, science-based process from soil data to harvest planning
            </p>
          </div>
          <div className="grid gap-12 lg:grid-cols-4">
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                1
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Input Conditions</h3>
              <p className="text-muted-foreground">
                Provide your soil nutrients (N, P, K), pH, temperature, humidity, and rainfall data
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                2
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Model Analysis</h3>
              <p className="text-muted-foreground">
                Our trained ML models evaluate your conditions against 22 crop profiles and growing requirements
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                3
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Get Recommendations</h3>
              <p className="text-muted-foreground">
                Receive crop suggestions with confidence scores, seasonal guidance, and agronomic best practices
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                4
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Track & Refine</h3>
              <p className="text-muted-foreground">
                Save predictions, compare results over time, and optimize your cultivation strategy
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="border-b border-border px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Built for the agricultural ecosystem
            </h2>
          </div>
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="rounded-xl border border-card-border bg-card p-8">
              <Leaf className="mb-4 h-10 w-10 text-primary" />
              <h3 className="mb-3 text-xl font-semibold text-card-foreground">Farmers</h3>
              <p className="text-muted-foreground">
                Reduce crop failure risk by choosing varieties scientifically matched to your land. Optimize yield and resource efficiency through data-driven decisions.
              </p>
            </div>
            <div className="rounded-xl border border-card-border bg-card p-8">
              <Brain className="mb-4 h-10 w-10 text-secondary" />
              <h3 className="mb-3 text-xl font-semibold text-card-foreground">Researchers</h3>
              <p className="text-muted-foreground">
                Access transparent model analytics, feature importance rankings, and correlation data. Test hypotheses against real-world agricultural patterns.
              </p>
            </div>
            <div className="rounded-xl border border-card-border bg-card p-8">
              <TrendingUp className="mb-4 h-10 w-10 text-accent" />
              <h3 className="mb-3 text-xl font-semibold text-card-foreground">Policymakers</h3>
              <p className="text-muted-foreground">
                Understand regional crop viability, predict agricultural outcomes, and design evidence-based policies for sustainable food security.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Signals */}
      <section className="border-b border-border px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Trustworthy predictions grounded in science
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                OptiCrop is not a black box. Every recommendation is backed by validated machine learning models trained on real agricultural data, with transparent accuracy metrics and explainable feature importance.
              </p>
              <ul className="mt-8 space-y-4">
                <li className="flex gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Shield className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">Model accuracy tracking</div>
                    <div className="text-sm text-muted-foreground">Compare multiple algorithms and monitor performance over time</div>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Shield className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">Explainable predictions</div>
                    <div className="text-sm text-muted-foreground">See which factors drive each recommendation with feature importance scores</div>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Shield className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">Agronomic validation</div>
                    <div className="text-sm text-muted-foreground">Every crop profile includes ideal ranges verified against agricultural research</div>
                  </div>
                </li>
              </ul>
            </div>
            <div className="rounded-xl border border-card-border bg-card p-8 lg:p-12">
              <div className="space-y-6">
                <div>
                  <div className="mb-2 text-4xl font-bold text-primary">94.2%</div>
                  <div className="text-muted-foreground">Average model accuracy across ensemble</div>
                </div>
                <div className="h-px bg-border" />
                <div>
                  <div className="mb-2 text-4xl font-bold text-secondary">22</div>
                  <div className="text-muted-foreground">Crop varieties with detailed cultivation profiles</div>
                </div>
                <div className="h-px bg-border" />
                <div>
                  <div className="mb-2 text-4xl font-bold text-accent">7</div>
                  <div className="text-muted-foreground">Environmental factors analyzed per prediction</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Ready to optimize your crop selection?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Join farmers, researchers, and agricultural professionals using OptiCrop to make confident, data-driven planting decisions.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link href="/sign-up">
              <Button size="lg" className="gap-2" data-testid="button-cta-signup">
                Create Free Account <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" data-testid="button-cta-contact">Contact Sales</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30 px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-3">
              <img src={`${window.location.origin}${basePath}/logo.png`} alt="OptiCrop" className="h-6 w-6" />
              <span className="font-semibold text-foreground">OptiCrop</span>
            </div>
            <div className="text-center text-sm text-muted-foreground sm:text-right">
              Precision agriculture platform for data-driven crop selection
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
