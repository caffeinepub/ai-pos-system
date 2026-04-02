import type { UserProfile } from "@/backend";
import { Variant_admin_staff } from "@/backend";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useActor } from "@/hooks/useActor";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { SAMPLE_STORE_ID } from "@/lib/sample-data";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Shield, ShoppingCart, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

interface LoginPageProps {
  userProfile: UserProfile | null;
  profileFetched: boolean;
}

export function LoginPage({ userProfile, profileFetched }: LoginPageProps) {
  const { login, loginStatus, identity } = useInternetIdentity();
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const [profileName, setProfileName] = useState("");
  const [profileRole, setProfileRole] = useState<Variant_admin_staff>(
    Variant_admin_staff.staff,
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const isAuthenticated = !!identity;
  const showProfileSetup =
    isAuthenticated && profileFetched && userProfile === null;

  const handleLogin = async () => {
    try {
      await login();
    } catch (err: unknown) {
      const error = err as { message?: string };
      if (error.message === "User is already authenticated") {
        // already logged in, skip
      }
    }
  };

  const handleSaveProfile = async () => {
    if (!profileName.trim() || !actor) return;
    setSavingProfile(true);
    try {
      await actor.saveCallerUserProfile({
        name: profileName.trim(),
        role: profileRole,
        storeId: SAMPLE_STORE_ID,
      });
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
      queryClient.invalidateQueries({ queryKey: ["isAdmin"] });
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4 shadow-elevated">
            <ShoppingCart className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold">AI POS System</h1>
          <p className="text-muted-foreground mt-1">Sharma General Store</p>
        </div>

        <Card className="border border-border shadow-elevated">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl">Sign In</CardTitle>
            <CardDescription>
              Secure login powered by Internet Identity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Features list */}
            <div className="space-y-2">
              {[
                { icon: Sparkles, text: "AI-powered sales assistant" },
                { icon: Shield, text: "GST-ready invoicing for India" },
                { icon: ShoppingCart, text: "Real-time inventory management" },
              ].map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-3 text-sm text-muted-foreground"
                >
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="h-3.5 w-3.5 text-primary" />
                  </div>
                  {text}
                </div>
              ))}
            </div>

            <Button
              className="w-full h-11 text-base font-semibold"
              onClick={handleLogin}
              disabled={loginStatus === "logging-in"}
              data-ocid="login.primary_button"
            >
              {loginStatus === "logging-in" ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Connecting...
                </>
              ) : (
                "Sign In with Internet Identity"
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              No account needed. Internet Identity is your secure wallet.
            </p>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          © {new Date().getFullYear()}. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </motion.div>

      {/* Profile Setup Dialog */}
      <Dialog open={showProfileSetup}>
        <DialogContent data-ocid="profile_setup.dialog">
          <DialogHeader>
            <DialogTitle>Set Up Your Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Welcome! Tell us your name and role to get started.
            </p>
            <div className="space-y-1">
              <Label>Your Name</Label>
              <Input
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="e.g. Raj Sharma"
                onKeyDown={(e) => e.key === "Enter" && handleSaveProfile()}
                data-ocid="profile_setup.name.input"
                autoFocus
              />
            </div>
            <div className="space-y-1">
              <Label>Role</Label>
              <Select
                value={profileRole}
                onValueChange={(v) => setProfileRole(v as Variant_admin_staff)}
              >
                <SelectTrigger data-ocid="profile_setup.role.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin (Full Access)</SelectItem>
                  <SelectItem value="staff">Staff (POS + Inventory)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={handleSaveProfile}
              disabled={!profileName.trim() || savingProfile}
              className="w-full"
              data-ocid="profile_setup.save.primary_button"
            >
              {savingProfile ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
