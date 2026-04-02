import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { AnimatePresence } from "motion/react";
import { ThemeProvider } from "next-themes";
import { useMemo, useState } from "react";

import { AIAssistant } from "@/components/AIAssistant";
import { BottomNav } from "@/components/BottomNav";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";

import { Dashboard } from "@/pages/Dashboard";
import { Inventory } from "@/pages/Inventory";
import { LoginPage } from "@/pages/LoginPage";
import { POS } from "@/pages/POS";
import { Products } from "@/pages/Products";
import { Reports } from "@/pages/Reports";
import { Settings } from "@/pages/Settings";

import { useAI } from "@/hooks/useAI";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useOfflineSync } from "@/hooks/useOfflineSync";
import { useGetAllProducts } from "@/hooks/useProducts";
import { useGetLowStockProducts } from "@/hooks/useProducts";
import { useGetCallerUserProfile } from "@/hooks/useUserProfile";

import type { Page } from "@/types/pos";

function AppInner() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched: profileFetched,
  } = useGetCallerUserProfile();
  const { data: products = [] } = useGetAllProducts();
  const { data: lowStockProducts = [] } = useGetLowStockProducts();
  const { isOnline } = useOfflineSync();

  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [aiOpen, setAIOpen] = useState(false);

  const isAdmin = useMemo(() => userProfile?.role === "admin", [userProfile]);

  const {
    messages,
    isLoading: aiLoading,
    sendMessage,
    clearMessages,
  } = useAI(products);

  // Show loading state while checking auth
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginPage
        userProfile={userProfile ?? null}
        profileFetched={profileFetched}
      />
    );
  }

  if (profileLoading && !profileFetched) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  const navigate = (page: Page) => {
    // Role-based navigation
    if (
      !isAdmin &&
      (page === "products" || page === "reports" || page === "settings")
    ) {
      setCurrentPage("pos");
      return;
    }
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard onNavigate={navigate} />;
      case "pos":
        return <POS />;
      case "products":
        return isAdmin ? <Products /> : <POS />;
      case "inventory":
        return <Inventory />;
      case "reports":
        return isAdmin ? <Reports /> : <Dashboard onNavigate={navigate} />;
      case "settings":
        return <Settings isAdmin={isAdmin} />;
      default:
        return <Dashboard onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop sidebar */}
      <Sidebar
        currentPage={currentPage}
        onNavigate={navigate}
        isAdmin={isAdmin}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col md:ml-16">
        {/* Top bar */}
        <TopBar
          currentPage={currentPage}
          isOnline={isOnline}
          userProfile={userProfile ?? null}
          onAIToggle={() => setAIOpen((p) => !p)}
          aiOpen={aiOpen}
          lowStockCount={lowStockProducts.length}
        />

        {/* Page content */}
        <main
          className="flex-1 mt-16 pb-20 md:pb-4 overflow-hidden"
          style={{ height: "calc(100vh - 64px)" }}
        >
          <div className="h-full overflow-y-auto">
            <AnimatePresence mode="wait">{renderPage()}</AnimatePresence>
          </div>
        </main>
      </div>

      {/* AI Assistant - desktop sidebar */}
      {aiOpen && (
        <div className="hidden lg:flex flex-col w-80 border-l border-border fixed right-0 top-0 h-full bg-card z-20">
          <AIAssistant
            messages={messages}
            isLoading={aiLoading}
            onSend={sendMessage}
            onClear={clearMessages}
            onClose={() => setAIOpen(false)}
          />
        </div>
      )}

      {/* AI Assistant - mobile bottom drawer */}
      <Sheet open={aiOpen} onOpenChange={setAIOpen}>
        <SheetContent
          side="bottom"
          className="h-[80vh] p-0 lg:hidden"
          data-ocid="ai.sheet"
        >
          <AIAssistant
            messages={messages}
            isLoading={aiLoading}
            onSend={sendMessage}
            onClear={clearMessages}
            onClose={() => setAIOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Bottom nav - mobile */}
      <BottomNav
        currentPage={currentPage}
        onNavigate={navigate}
        isAdmin={isAdmin}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <AppInner />
      <Toaster richColors position="top-center" />
    </ThemeProvider>
  );
}
