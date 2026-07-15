import { useState } from "react";
import { Link } from "wouter";
import { useCreateContactMessage } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, Send } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Contact() {
  const { toast } = useToast();
  const createMessage = useCreateContactMessage();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    createMessage.mutate(
      { data: formData },
      {
        onSuccess: () => {
          setSubmitted(true);
          toast({
            title: "Message sent",
            description: "We'll get back to you as soon as possible",
          });
          setFormData({ name: "", email: "", subject: "", message: "" });
        },
        onError: () => {
          toast({
            title: "Failed to send message",
            description: "Please try again later",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-3">
            <img src={`${window.location.origin}${basePath}/logo.png`} alt="OptiCrop" className="h-8 w-8" />
            <span className="text-xl font-bold tracking-tight text-foreground">OptiCrop</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/sign-in">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/sign-up">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Contact Form */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-2xl">
          <div className="mb-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">Get in Touch</h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Have questions about OptiCrop? We're here to help farmers, researchers, and organizations leverage precision agriculture.
            </p>
          </div>

          {submitted ? (
            <Card className="p-12 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary/10">
                <Send className="h-8 w-8 text-secondary" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Message Sent!</h2>
              <p className="mt-2 text-muted-foreground">
                Thank you for reaching out. We'll review your message and get back to you soon.
              </p>
              <Button onClick={() => setSubmitted(false)} className="mt-6" data-testid="button-send-another">
                Send Another Message
              </Button>
            </Card>
          ) : (
            <Card className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="name">Your Name</Label>
                    <Input
                      id="name"
                      required
                      value={formData.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      placeholder="Enter your name"
                      data-testid="input-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      placeholder="you@example.com"
                      data-testid="input-email"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    required
                    value={formData.subject}
                    onChange={(e) => handleChange("subject", e.target.value)}
                    placeholder="What's this about?"
                    data-testid="input-subject"
                  />
                </div>

                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    required
                    value={formData.message}
                    onChange={(e) => handleChange("message", e.target.value)}
                    placeholder="Tell us how we can help..."
                    rows={6}
                    data-testid="input-message"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2"
                  disabled={createMessage.isPending}
                  data-testid="button-submit"
                >
                  {createMessage.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
