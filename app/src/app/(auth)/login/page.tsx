'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import Image from "next/image";
import { login } from "@/app/actions/auth";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError(null);
    const result = await login(formData);
    
    if (result?.error) {
      setError(result.error);
      setIsLoading(false);
    }
    // if successful, login action will redirect
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 p-4">
      <div className="w-full max-w-md bg-card border-2 border-border/80 rounded-3xl p-8 shadow-xl relative overflow-hidden">
        {/* Subtle decorative tape */}
        <div className="absolute -top-4 right-8 w-16 h-8 bg-primary/20 border border-primary/30 rotate-3 opacity-70" />
        
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <Image src="/logo.png" alt="StudyInk" width={140} height={40} className="w-32 mx-auto" />
          </Link>
          <h1 className="text-2xl font-bold font-sans">Welcome back</h1>
          <p className="text-sm text-muted-foreground mt-2">Log in to continue your learning journey.</p>
        </div>

        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="email">Email Address</label>
            <Input 
              id="email"
              name="email"
              type="email" 
              placeholder="alex@university.edu" 
              className="bg-secondary/30 border-border rounded-xl h-12"
              required
            />
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium" htmlFor="password">Password</label>
              <Link href="#" className="text-xs text-primary hover:underline">Forgot password?</Link>
            </div>
            <Input 
              id="password"
              name="password"
              type="password" 
              placeholder="••••••••" 
              className="bg-secondary/30 border-border rounded-xl h-12"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg">
              {error}
            </div>
          )}

          <Button type="submit" disabled={isLoading} className="w-full h-12 rounded-xl text-base mt-6 shadow-sm">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm">
          <span className="text-muted-foreground">Don&apos;t have an account? </span>
          <Link href="/signup" className="text-primary font-semibold hover:underline">Sign up</Link>
        </div>
      </div>
    </div>
  );
}
