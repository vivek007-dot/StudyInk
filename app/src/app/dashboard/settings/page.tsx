import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Bell, Shield, Paintbrush } from "lucide-react";
import { SketchDivider } from "@/components/ui/sketch-divider";

export default function SettingsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold font-sans">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Settings Navigation */}
        <div className="w-full md:w-64 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-card border border-primary/20 shadow-sm rounded-xl text-primary font-medium text-left transition-colors">
            <User className="w-5 h-5" /> Profile
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-muted-foreground hover:bg-secondary/50 rounded-xl font-medium text-left transition-colors">
            <Bell className="w-5 h-5" /> Notifications
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-muted-foreground hover:bg-secondary/50 rounded-xl font-medium text-left transition-colors">
            <Shield className="w-5 h-5" /> Security
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-muted-foreground hover:bg-secondary/50 rounded-xl font-medium text-left transition-colors">
            <Paintbrush className="w-5 h-5" /> Appearance
          </button>
        </div>

        {/* Settings Content */}
        <div className="flex-1 space-y-8">
          
          <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
            <h2 className="text-xl font-bold mb-6 font-sans">Profile Details</h2>
            
            <div className="flex items-center gap-6 mb-8">
              <div className="w-24 h-24 bg-primary/20 border-2 border-primary/30 rounded-full flex items-center justify-center text-3xl font-bold text-primary">
                AC
              </div>
              <div className="space-y-2">
                <Button variant="outline" className="rounded-xl shadow-sm">Change Avatar</Button>
                <p className="text-xs text-muted-foreground">JPG, GIF or PNG. Max size of 2MB.</p>
              </div>
            </div>
            
            <SketchDivider className="my-6" />
            
            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">First Name</label>
                  <Input defaultValue="Alex" className="bg-secondary/30 border-border rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Last Name</label>
                  <Input defaultValue="Chen" className="bg-secondary/30 border-border rounded-xl" />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input defaultValue="alex.chen@student.university.edu" disabled className="bg-secondary/50 text-muted-foreground border-border rounded-xl" />
                <p className="text-xs text-muted-foreground">Email is tied to your account and cannot be changed here.</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Bio / Major</label>
                <Input defaultValue="Biology Major | Class of '28" className="bg-secondary/30 border-border rounded-xl" />
              </div>
              
              <div className="pt-4 flex justify-end">
                <Button className="rounded-xl px-8">Save Changes</Button>
              </div>
            </form>
          </div>
          
          <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-8">
            <h2 className="text-xl font-bold text-destructive mb-2">Danger Zone</h2>
            <p className="text-sm text-muted-foreground mb-6">Once you delete your account, there is no going back. Please be certain.</p>
            <Button variant="destructive" className="rounded-xl font-semibold">Delete Account</Button>
          </div>
          
        </div>
      </div>
    </div>
  );
}
