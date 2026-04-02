import type { Variant_admin_staff } from "@/backend";
import { Variant_admin_staff as VA } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAISettings } from "@/hooks/useAI";
import { useActor } from "@/hooks/useActor";
import { useGetCallerUserProfile } from "@/hooks/useUserProfile";
import { SAMPLE_BUSINESS, SAMPLE_STORE_ID } from "@/lib/sample-data";
import { useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Eye,
  EyeOff,
  FileText,
  Key,
  Loader2,
  Lock,
  Palette,
  Plus,
  Receipt,
  Save,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { useState } from "react";
import { toast } from "sonner";

interface SettingsProps {
  isAdmin: boolean;
}

export function Settings({ isAdmin }: SettingsProps) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
  const aiSettings = useAISettings();

  // Business settings
  const [shopName, setShopName] = useState(SAMPLE_BUSINESS.shopName);
  const [address, setAddress] = useState(SAMPLE_BUSINESS.address);
  const [gstin, setGstin] = useState(SAMPLE_BUSINESS.gstin);
  const [phone, setPhone] = useState(SAMPLE_BUSINESS.phone);
  const [logoUrl, setLogoUrl] = useState("");
  const [savingBusiness, setSavingBusiness] = useState(false);

  // GST settings
  const [defaultGST, setDefaultGST] = useState("18");
  const [showTaxBreakdown, setShowTaxBreakdown] = useState(true);

  // Invoice settings
  const [invoiceTemplate, setInvoiceTemplate] = useState<
    "minimal" | "detailed" | "thermal"
  >("detailed");

  // AI settings
  const [openaiKey, setOpenaiKey] = useState(() => aiSettings.getOpenAIKey());
  const [geminiKey, setGeminiKey] = useState(() => aiSettings.getGeminiKey());
  const [aiProvider, setAIProvider] = useState<"openai" | "gemini">(() =>
    aiSettings.getProvider(),
  );
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);

  // User creation
  const [newUsername, setNewUsername] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserRole, setNewUserRole] = useState<Variant_admin_staff>(VA.staff);
  const [creatingUser, setCreatingUser] = useState(false);

  const handleSaveBusiness = async () => {
    if (!shopName || !gstin) {
      toast.error("Shop name and GSTIN are required");
      return;
    }
    setSavingBusiness(true);
    try {
      if (actor) {
        await actor.updateBusinessSettings({
          shopName,
          address,
          gstin,
          phone,
          logoUrl,
        });
      }
      toast.success("Business settings saved!");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSavingBusiness(false);
    }
  };

  const handleSaveGST = async () => {
    try {
      if (actor) {
        await actor.updateDefaultGstPercent(
          BigInt(Number.parseInt(defaultGST)),
        );
      }
      toast.success("GST settings saved!");
    } catch {
      toast.error("Failed to save GST settings");
    }
  };

  const handleSaveAPIKeys = () => {
    aiSettings.saveOpenAIKey(openaiKey);
    aiSettings.saveGeminiKey(geminiKey);
    aiSettings.saveProvider(aiProvider);
    toast.success("API keys saved securely!");
  };

  const handleCreateUser = async () => {
    if (!newUsername || !newUserName) {
      toast.error("Username and name are required");
      return;
    }
    setCreatingUser(true);
    try {
      if (actor) {
        await actor.createUser({
          username: newUsername,
          name: newUserName,
          role: newUserRole,
          storeId: SAMPLE_STORE_ID,
        });
        toast.success(`User ${newUserName} created!`);
        setNewUsername("");
        setNewUserName("");
        queryClient.invalidateQueries({ queryKey: ["users"] });
      }
    } catch {
      toast.error("Failed to create user");
    } finally {
      setCreatingUser(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="p-4"
      data-ocid="settings.page"
    >
      {!isAdmin && (
        <div
          className="mb-4 p-3 rounded-xl border border-warning/30 bg-warning/5 flex items-center gap-2"
          data-ocid="settings.restricted.card"
        >
          <Lock className="h-4 w-4 text-warning" />
          <p className="text-sm text-warning-foreground">
            Settings are restricted. Contact your admin.
          </p>
        </div>
      )}

      <Tabs defaultValue="business">
        <TabsList className="flex-wrap h-auto gap-1 mb-4">
          <TabsTrigger value="business" data-ocid="settings.business.tab">
            <Building2 className="h-4 w-4 mr-1" /> Business
          </TabsTrigger>
          <TabsTrigger value="gst" data-ocid="settings.gst.tab">
            <Receipt className="h-4 w-4 mr-1" /> GST
          </TabsTrigger>
          <TabsTrigger value="invoice" data-ocid="settings.invoice.tab">
            <FileText className="h-4 w-4 mr-1" /> Invoice
          </TabsTrigger>
          <TabsTrigger value="theme" data-ocid="settings.theme.tab">
            <Palette className="h-4 w-4 mr-1" /> Theme
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="users" data-ocid="settings.users.tab">
              <Users className="h-4 w-4 mr-1" /> Users
            </TabsTrigger>
          )}
          <TabsTrigger value="apikeys" data-ocid="settings.apikeys.tab">
            <Key className="h-4 w-4 mr-1" /> API Keys
          </TabsTrigger>
        </TabsList>

        {/* Business */}
        <TabsContent value="business">
          <Card className="border border-border shadow-card">
            <CardHeader>
              <CardTitle className="text-base">Business Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Shop Name *</Label>
                  <Input
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    disabled={!isAdmin}
                    data-ocid="settings.shop_name.input"
                  />
                </div>
                <div className="space-y-1">
                  <Label>GSTIN *</Label>
                  <Input
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    placeholder="22AAAAA0000A1Z5"
                    className="font-mono"
                    disabled={!isAdmin}
                    data-ocid="settings.gstin.input"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Phone</Label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    type="tel"
                    disabled={!isAdmin}
                    data-ocid="settings.phone.input"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Logo URL</Label>
                  <Input
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="https://..."
                    disabled={!isAdmin}
                    data-ocid="settings.logo_url.input"
                  />
                </div>
                <div className="col-span-full space-y-1">
                  <Label>Address</Label>
                  <Input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    disabled={!isAdmin}
                    data-ocid="settings.address.input"
                  />
                </div>
              </div>
              {isAdmin && (
                <Button
                  onClick={handleSaveBusiness}
                  disabled={savingBusiness}
                  data-ocid="settings.business_save.primary_button"
                >
                  {savingBusiness ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 mr-1" />
                  )}
                  Save Business Info
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* GST */}
        <TabsContent value="gst">
          <Card className="border border-border shadow-card">
            <CardHeader>
              <CardTitle className="text-base">GST Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label>Default GST Rate</Label>
                <Select
                  value={defaultGST}
                  onValueChange={setDefaultGST}
                  disabled={!isAdmin}
                >
                  <SelectTrigger
                    className="w-32"
                    data-ocid="settings.default_gst.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["0", "5", "12", "18", "28"].map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}%
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Show Tax Breakdown</p>
                  <p className="text-xs text-muted-foreground">
                    Display CGST/SGST separately on invoices
                  </p>
                </div>
                <Switch
                  checked={showTaxBreakdown}
                  onCheckedChange={setShowTaxBreakdown}
                  disabled={!isAdmin}
                  data-ocid="settings.tax_breakdown.switch"
                />
              </div>
              {isAdmin && (
                <Button
                  onClick={handleSaveGST}
                  data-ocid="settings.gst_save.primary_button"
                >
                  <Save className="h-4 w-4 mr-1" /> Save GST Settings
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Invoice */}
        <TabsContent value="invoice">
          <Card className="border border-border shadow-card">
            <CardHeader>
              <CardTitle className="text-base">Invoice Template</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(["minimal", "detailed", "thermal"] as const).map((tmpl) => (
                  <button
                    type="button"
                    key={tmpl}
                    onClick={() => setInvoiceTemplate(tmpl)}
                    className={`p-3 rounded-xl border-2 text-sm font-medium capitalize transition-all ${
                      invoiceTemplate === tmpl
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/50"
                    }`}
                    data-ocid={`settings.invoice_${tmpl}.toggle`}
                  >
                    <div className="h-16 bg-muted rounded-lg mb-2 flex items-center justify-center">
                      <FileText className="h-6 w-6 text-muted-foreground" />
                    </div>
                    {tmpl}
                    {tmpl === "thermal" ? " (80mm)" : " (A4)"}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Theme */}
        <TabsContent value="theme">
          <Card className="border border-border shadow-card">
            <CardHeader>
              <CardTitle className="text-base">Theme & Appearance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Dark Mode</p>
                  <p className="text-xs text-muted-foreground">
                    Switch between light and dark theme
                  </p>
                </div>
                <Switch
                  checked={theme === "dark"}
                  onCheckedChange={(v) => setTheme(v ? "dark" : "light")}
                  data-ocid="settings.dark_mode.switch"
                />
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-sm font-medium">Current Theme</p>
                <Badge variant="secondary" className="capitalize">
                  {theme}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users (Admin only) */}
        {isAdmin && (
          <TabsContent value="users">
            <Card className="border border-border shadow-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center justify-between">
                  User Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-lg bg-muted/50 space-y-3">
                  <p className="text-sm font-medium">Create New User</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Username</Label>
                      <Input
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        placeholder="john.doe"
                        className="h-8"
                        data-ocid="settings.new_username.input"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Full Name</Label>
                      <Input
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        placeholder="John Doe"
                        className="h-8"
                        data-ocid="settings.new_user_name.input"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Role</Label>
                      <Select
                        value={newUserRole}
                        onValueChange={(v) =>
                          setNewUserRole(v as Variant_admin_staff)
                        }
                      >
                        <SelectTrigger
                          className="h-8"
                          data-ocid="settings.new_user_role.select"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="staff">Staff</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button
                        size="sm"
                        onClick={handleCreateUser}
                        disabled={creatingUser}
                        className="h-8 w-full"
                        data-ocid="settings.create_user.primary_button"
                      >
                        {creatingUser ? (
                          <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                        ) : (
                          <Plus className="h-3.5 w-3.5 mr-1" />
                        )}
                        Create
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* API Keys */}
        <TabsContent value="apikeys">
          <Card className="border border-border shadow-card">
            <CardHeader>
              <CardTitle className="text-base">AI API Keys</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label>AI Provider</Label>
                <Select
                  value={aiProvider}
                  onValueChange={(v) => setAIProvider(v as "openai" | "gemini")}
                >
                  <SelectTrigger
                    className="w-40"
                    data-ocid="settings.ai_provider.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">OpenAI</SelectItem>
                    <SelectItem value="gemini">Google Gemini</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label>OpenAI API Key</Label>
                <div className="flex gap-2">
                  <Input
                    type={showOpenaiKey ? "text" : "password"}
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    placeholder="sk-..."
                    className="font-mono text-sm"
                    data-ocid="settings.openai_key.input"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowOpenaiKey((p) => !p)}
                  >
                    {showOpenaiKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-1">
                <Label>Google Gemini API Key</Label>
                <div className="flex gap-2">
                  <Input
                    type={showGeminiKey ? "text" : "password"}
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    placeholder="AIza..."
                    className="font-mono text-sm"
                    data-ocid="settings.gemini_key.input"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowGeminiKey((p) => !p)}
                  >
                    {showGeminiKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                Keys are stored in browser localStorage only. Never sent to our
                servers.
              </p>

              <Button
                onClick={handleSaveAPIKeys}
                data-ocid="settings.apikeys_save.primary_button"
              >
                <Save className="h-4 w-4 mr-1" /> Save API Keys
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
