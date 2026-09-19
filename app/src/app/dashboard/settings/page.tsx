'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  User,
  Bell,
  Shield,
  Paintbrush,
  Sun,
  Moon,
  Laptop,
  Check,
  Sparkles,
  BookOpen,
  Volume2,
  Lock,
  Flame,
  FileText
} from 'lucide-react';
import { SketchDivider } from '@/components/ui/sketch-divider';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance' | 'notifications' | 'security'>('appearance');
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent SSR hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = resolvedTheme === 'dark';

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      <div>
        <h1 className="text-3xl font-bold font-sans">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account, study preferences, and notebook theme.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Settings Navigation Sidebar */}
        <div className="w-full md:w-64 space-y-1.5 shrink-0">
          <button
            onClick={() => setActiveTab('appearance')}
            className={cn(
              'w-full flex items-center justify-between px-4 py-3 rounded-xl font-medium text-left text-sm transition-all',
              activeTab === 'appearance'
                ? 'bg-amber-100/90 dark:bg-amber-950/80 text-amber-950 dark:text-amber-100 font-semibold border-l-4 border-amber-600 dark:border-amber-400 shadow-xs'
                : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
            )}
          >
            <div className="flex items-center gap-3">
              <Paintbrush className="w-4 h-4 text-amber-800 dark:text-amber-400" />
              <span>Appearance</span>
            </div>
            {mounted && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-200/60 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200">
                {isDark ? 'Dark' : 'Light'}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-left text-sm transition-all',
              activeTab === 'profile'
                ? 'bg-amber-100/90 dark:bg-amber-950/80 text-amber-950 dark:text-amber-100 font-semibold border-l-4 border-amber-600 dark:border-amber-400 shadow-xs'
                : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
            )}
          >
            <User className="w-4 h-4 text-amber-800 dark:text-amber-400" />
            <span>Profile Details</span>
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-left text-sm transition-all',
              activeTab === 'notifications'
                ? 'bg-amber-100/90 dark:bg-amber-950/80 text-amber-950 dark:text-amber-100 font-semibold border-l-4 border-amber-600 dark:border-amber-400 shadow-xs'
                : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
            )}
          >
            <Bell className="w-4 h-4 text-amber-800 dark:text-amber-400" />
            <span>Notifications</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-left text-sm transition-all',
              activeTab === 'security'
                ? 'bg-amber-100/90 dark:bg-amber-950/80 text-amber-950 dark:text-amber-100 font-semibold border-l-4 border-amber-600 dark:border-amber-400 shadow-xs'
                : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
            )}
          >
            <Shield className="w-4 h-4 text-amber-800 dark:text-amber-400" />
            <span>Security & Data</span>
          </button>
        </div>

        {/* Settings Tab Content */}
        <div className="flex-1 space-y-8 min-w-0">

          {/* ================= APPEARANCE TAB ================= */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              
              {/* Theme Selector Section */}
              <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold font-sans">Theme & Dark Mode</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Choose between warm morning parchment paper or cozy midnight espresso.
                    </p>
                  </div>
                  <Badge variant="outline" className="hidden sm:inline-flex bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300/60 dark:border-amber-800/60 gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Live Theme Sync</span>
                  </Badge>
                </div>

                <SketchDivider className="my-5" />

                {/* Theme Mode Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* Light Mode - Warm Parchment */}
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={cn(
                      'relative p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between group',
                      theme === 'light'
                        ? 'border-amber-600 dark:border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 ring-2 ring-amber-600/30 shadow-sm'
                        : 'border-border bg-card/60 hover:border-amber-700/30 hover:bg-secondary/30'
                    )}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 shadow-2xs">
                          <Sun className="w-5 h-5" />
                        </div>
                        {theme === 'light' && (
                          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-600 text-white shadow-xs">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      <div>
                        <p className="font-bold text-sm text-foreground">Warm Parchment</p>
                        <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                          Light cream paper, warm leather accents, and sunny study vibes.
                        </p>
                      </div>
                    </div>

                    {/* Color Swatch Preview */}
                    <div className="mt-4 pt-3 border-t border-border/50 flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-full bg-[#FBF8F2] border border-[#E6DCCE] shadow-2xs" title="Background" />
                      <div className="w-4 h-4 rounded-full bg-[#FFFFFF] border border-[#E6DCCE] shadow-2xs" title="Card" />
                      <div className="w-4 h-4 rounded-full bg-[#8B4513] shadow-2xs" title="Primary Amber" />
                      <span className="text-[10px] text-muted-foreground ml-auto font-medium">Light</span>
                    </div>
                  </button>

                  {/* Dark Mode - Midnight Espresso */}
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={cn(
                      'relative p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between group',
                      theme === 'dark'
                        ? 'border-amber-600 dark:border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 ring-2 ring-amber-600/30 shadow-sm'
                        : 'border-border bg-card/60 hover:border-amber-700/30 hover:bg-secondary/30'
                    )}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-amber-950/80 border border-amber-700/40 flex items-center justify-center text-amber-400 shadow-2xs">
                          <Moon className="w-5 h-5" />
                        </div>
                        {theme === 'dark' && (
                          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-600 text-white shadow-xs">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      <div>
                        <p className="font-bold text-sm text-foreground">Midnight Espresso</p>
                        <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                          Deep mocha tones, glowing amber ink, perfect for late-night study.
                        </p>
                      </div>
                    </div>

                    {/* Color Swatch Preview */}
                    <div className="mt-4 pt-3 border-t border-border/50 flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-full bg-[#181513] border border-[#3D352E] shadow-2xs" title="Background" />
                      <div className="w-4 h-4 rounded-full bg-[#221E1B] border border-[#3D352E] shadow-2xs" title="Card" />
                      <div className="w-4 h-4 rounded-full bg-[#D97706] shadow-2xs" title="Glowing Amber" />
                      <span className="text-[10px] text-muted-foreground ml-auto font-medium">Dark</span>
                    </div>
                  </button>

                  {/* System Auto Sync */}
                  <button
                    type="button"
                    onClick={() => setTheme('system')}
                    className={cn(
                      'relative p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between group',
                      theme === 'system'
                        ? 'border-amber-600 dark:border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 ring-2 ring-amber-600/30 shadow-sm'
                        : 'border-border bg-card/60 hover:border-amber-700/30 hover:bg-secondary/30'
                    )}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-foreground shadow-2xs">
                          <Laptop className="w-5 h-5" />
                        </div>
                        {theme === 'system' && (
                          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-600 text-white shadow-xs">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      <div>
                        <p className="font-bold text-sm text-foreground">System Match</p>
                        <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                          Automatically switches to match your operating system theme.
                        </p>
                      </div>
                    </div>

                    {/* Color Swatch Preview */}
                    <div className="mt-4 pt-3 border-t border-border/50 flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-full bg-gradient-to-r from-[#FBF8F2] to-[#181513] border border-border shadow-2xs" />
                      <span className="text-[10px] text-muted-foreground ml-auto font-medium">Auto</span>
                    </div>
                  </button>

                </div>

                {/* Quick Toggle Switch Row */}
                <div className="mt-6 pt-5 border-t border-dashed border-border flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold">Quick Dark Mode Toggle</p>
                    <p className="text-xs text-muted-foreground">
                      Current active mode: <strong className="text-foreground capitalize">{isDark ? 'Dark Mode (Midnight Espresso)' : 'Light Mode (Warm Parchment)'}</strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setTheme(isDark ? 'light' : 'dark')}
                    className={cn(
                      'relative inline-flex h-8 w-16 shrink-0 cursor-pointer rounded-full p-1 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-600/30',
                      isDark ? 'bg-amber-600' : 'bg-muted-foreground/30'
                    )}
                    role="switch"
                    aria-checked={isDark}
                  >
                    <span
                      className={cn(
                        'pointer-events-none inline-flex h-6 w-6 transform items-center justify-center rounded-full bg-white shadow-sm transition duration-200 ease-in-out',
                        isDark ? 'translate-x-8 text-amber-700' : 'translate-x-0 text-amber-900'
                      )}
                    >
                      {isDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                </div>

              </div>

              {/* Live Notebook Preview Card */}
              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    <span>Live Notebook Preview</span>
                  </h3>
                  <span className="text-xs text-muted-foreground font-handwriting text-base">Sample Ruled Page</span>
                </div>

                {/* Mock Ruled Paper Card */}
                <div className="p-5 rounded-xl border border-border bg-dot-grid bg-background relative overflow-hidden shadow-inner">
                  <div className="w-12 h-3 bg-amber-400/40 dark:bg-amber-500/20 -rotate-3 rounded-xs mb-3" />
                  <h4 className="font-serif text-lg font-bold text-foreground">
                    Chapter 4: Neural Pathways & Memory Retention
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    Key takeaway: Spaced repetition triggers synaptic plasticity, cementing facts in long-term memory.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300/40">
                      ✓ 95% Mastered
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300/40">
                      🔥 14-Day Streak
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-medium text-muted-foreground bg-secondary">
                      5 Practice Quizzes
                    </span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ================= PROFILE TAB ================= */}
          {activeTab === 'profile' && (
            <div className="space-y-8">
              <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
                <h2 className="text-xl font-bold mb-6 font-sans">Profile Details</h2>
                
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-20 h-20 bg-amber-100 dark:bg-amber-950/80 border-2 border-amber-600/30 rounded-2xl flex items-center justify-center text-2xl font-bold text-amber-800 dark:text-amber-400 shadow-sm font-handwriting text-3xl">
                    SI
                  </div>
                  <div className="space-y-1.5">
                    <Button variant="outline" size="sm" className="rounded-xl shadow-xs">Change Avatar</Button>
                    <p className="text-xs text-muted-foreground">JPG, PNG or GIF. Max size 2MB.</p>
                  </div>
                </div>
                
                <SketchDivider className="my-6" />
                
                <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">First Name</label>
                      <Input defaultValue="Alex" className="bg-secondary/40 border-border rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Last Name</label>
                      <Input defaultValue="Chen" className="bg-secondary/40 border-border rounded-xl" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email Address</label>
                    <Input defaultValue="student@studyink.app" disabled className="bg-secondary/50 text-muted-foreground border-border rounded-xl" />
                    <p className="text-xs text-muted-foreground">Your email is tied to authentication and Supabase credentials.</p>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Major / Academic Focus</label>
                    <Input defaultValue="Computer Science & Cognitive Science" className="bg-secondary/40 border-border rounded-xl" />
                  </div>
                  
                  <div className="pt-4 flex justify-end">
                    <Button className="rounded-xl px-6 bg-primary hover:bg-primary/90 text-primary-foreground">
                      Save Changes
                    </Button>
                  </div>
                </form>
              </div>
              
              <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-8">
                <h2 className="text-xl font-bold text-destructive mb-2">Danger Zone</h2>
                <p className="text-sm text-muted-foreground mb-6">Permanently delete your StudyInk account, notebooks, flashcard decks, and quiz scores.</p>
                <Button variant="destructive" className="rounded-xl font-semibold">Delete Account</Button>
              </div>
            </div>
          )}

          {/* ================= NOTIFICATIONS TAB ================= */}
          {activeTab === 'notifications' && (
            <div className="bg-card border border-border rounded-2xl p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl font-bold font-sans">Study Notifications</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Control how and when StudyInk alerts you about study habits.</p>
              </div>

              <SketchDivider className="my-4" />

              <div className="space-y-4">
                {[
                  { title: "Daily Study Streak Reminders", desc: "Get a gentle nudge when your daily streak is about to reset.", defaultChecked: true },
                  { title: "Spaced Repetition Review Alerts", desc: "Notify when flashcards are due for active recall review.", defaultChecked: true },
                  { title: "Quiz Performance Digests", desc: "Receive weekly score improvement breakdowns.", defaultChecked: false },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-border bg-secondary/20">
                    <div className="space-y-0.5 max-w-md">
                      <p className="text-sm font-semibold text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      defaultChecked={item.defaultChecked}
                      className="w-4 h-4 accent-amber-700 dark:accent-amber-500 rounded cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= SECURITY TAB ================= */}
          {activeTab === 'security' && (
            <div className="bg-card border border-border rounded-2xl p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl font-bold font-sans">Security & Sessions</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Manage your password and active login devices.</p>
              </div>

              <SketchDivider className="my-4" />

              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-border bg-secondary/20 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold">Change Password</p>
                    <p className="text-xs text-muted-foreground">Update your master account password.</p>
                  </div>
                  <Button variant="outline" size="sm" className="rounded-xl">Update</Button>
                </div>

                <div className="p-4 rounded-xl border border-border bg-secondary/20 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold">Active Sessions</p>
                    <p className="text-xs text-muted-foreground">Logged in from current browser session.</p>
                  </div>
                  <Badge variant="outline" className="text-emerald-700 dark:text-emerald-300 border-emerald-300/40">Active Now</Badge>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
