import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin, useAddAdmin } from "../hooks/useQueries";
import { AdminPanel } from "./AdminPanel";
import { LogIn, LogOut, Shield, Sparkles } from "lucide-react";
import { toast } from "sonner";

export function Header() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const { data: isAdmin, isLoading: isAdminLoading } = useIsAdmin();
  const addAdminMutation = useAddAdmin();

  const isLoggedIn = loginStatus === "success" && identity;
  const isLoggingIn = loginStatus === "logging-in";

  const handleMakeAdmin = async () => {
    try {
      await addAdminMutation.mutateAsync();
      toast.success("You are now an admin!");
    } catch (error) {
      toast.error("Failed to become admin");
      console.error(error);
    }
  };

  return (
    <header className="border-b-4 border-border bg-card shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-primary animate-float" />
            <div>
              <h1 className="font-display text-3xl sm:text-4xl bg-gradient-to-r from-primary via-secondary to-accent text-gradient">
                RETRO TOYS
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground font-semibold">
                A journey through toy history since 1980
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-center">
            {isLoggedIn ? (
              <>
                {isAdmin && (
                  <Badge
                    variant="outline"
                    className="border-2 border-primary font-bold text-primary"
                  >
                    <Shield className="mr-1 h-3 w-3" />
                    Admin
                  </Badge>
                )}

                {isAdmin && <AdminPanel />}

                {!isAdminLoading && !isAdmin && (
                  <Button
                    onClick={handleMakeAdmin}
                    disabled={addAdminMutation.isPending}
                    variant="outline"
                    className="border-2 font-semibold"
                  >
                    {addAdminMutation.isPending ? "Making Admin..." : "Become Admin"}
                  </Button>
                )}

                <Button
                  onClick={clear}
                  variant="outline"
                  className="border-2 font-semibold"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <Button
                onClick={login}
                disabled={isLoggingIn}
                className="font-bold border-2 shadow-retro hover:shadow-retro-lg"
              >
                <LogIn className="mr-2 h-4 w-4" />
                {isLoggingIn ? "Logging in..." : "Login"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
