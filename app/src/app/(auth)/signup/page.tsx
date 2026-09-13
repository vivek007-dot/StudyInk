'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, Loader2 } from "lucide-react";
import { signup } from "@/app/actions/auth";

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError(null);
    const result = await signup(formData);
    
    if (result?.error) {
      setError(result.error);
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 p-4">
      <div className="w-full max-w-xl bg-card border-2 border-border/80 rounded-3xl p-8 shadow-xl flex flex-col md:flex-row overflow-hidden relative">
        
        {/* Left column / Form */}
        <div className="flex-1 md:pr-8 md:border-r border-border/50 relative z-10">
          <div className="text-left mb-8">
            <Link href="/" className="inline-block mb-4">
              <Image src="/logo.png" alt="StudyInk" width={120} height={35} className="w-28" />
            </Link>
            <h1 className="text-2xl font-bold font-sans">Create an account</h1>
            <p className="text-sm text-muted-foreground mt-1">Start turning your notes into knowledge.</p>
          </div>

          <form action={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="firstName">First Name</label>
                <Input id="firstName" name="firstName" placeholder="Alex" className="bg-secondary/30 border-border rounded-xl h-11" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="lastName">Last Name</label>
                <Input id="lastName" name="lastName" placeholder="Chen" className="bg-secondary/30 border-border rounded-xl h-11" required />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="email">Email Address</label>
              <Input 
                id="email"
                name="email"
                type="email" 
                placeholder="alex@university.edu" 
                className="bg-secondary/30 border-border rounded-xl h-11"
                required
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="password">Password</label>
              <Input 
                id="password"
                name="password"
                type="password" 
                placeholder="••••••••" 
                className="bg-secondary/30 border-border rounded-xl h-11"
                required
              />
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg">
                {error}
              </div>
            )}

            <Button type="submit" disabled={isLoading} className="w-full h-11 rounded-xl text-base mt-6 shadow-sm">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing Up...
                </>
              ) : (
                "Sign Up"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link href="/login" className="text-primary font-semibold hover:underline">Log in</Link>
          </div>
        </div>
        
        {/* Right column / Info */}
        <div className="hidden md:flex flex-1 pl-8 flex-col justify-center relative z-10">
          <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6">
            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg mb-2">Study Smarter</h3>
            <ul className="text-sm text-muted-foreground space-y-3 font-medium">
              <li className="flex gap-2 items-start">
                <span className="text-primary mt-0.5">✓</span>
                AI-generated flashcards
              </li>
              <li className="flex gap-2 items-start">
                <span className="text-primary mt-0.5">✓</span>
                Instant practice quizzes
              </li>
              <li className="flex gap-2 items-start">
                <span className="text-primary mt-0.5">✓</span>
                Semantic search across notes
              </li>
              <li className="flex gap-2 items-start">
                <span className="text-primary mt-0.5">✓</span>
                Track your study streaks
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
