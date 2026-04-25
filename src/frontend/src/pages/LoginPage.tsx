import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { ArrowRight, CheckSquare } from "lucide-react";

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoading = loginStatus === "logging-in";

  return (
    <div
      className="min-h-screen bg-background flex items-center justify-center p-6"
      data-ocid="login.page"
    >
      <div className="w-full max-w-sm">
        {/* Card */}
        <div className="bg-card rounded-2xl border border-border shadow-lg p-8 flex flex-col items-center text-center animate-fade-in">
          {/* Logo */}
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-md mb-6">
            <CheckSquare className="w-7 h-7 text-primary-foreground" />
          </div>

          <h1 className="font-display text-2xl font-bold text-foreground tracking-tight mb-2">
            TaskFlow
          </h1>
          <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
            Your personal task manager. Sign in with Internet Identity to access
            your workspace.
          </p>

          <Button
            data-ocid="login.signin.button"
            size="lg"
            className="w-full gap-2 font-semibold h-11"
            onClick={() => login()}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign in with Internet Identity
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>

          <p className="text-xs text-muted-foreground mt-5 leading-relaxed">
            Internet Identity provides secure, anonymous authentication. No
            email or password required.
          </p>
        </div>

        <p className="text-center text-[11px] text-muted-foreground/50 mt-6">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noreferrer"
            className="hover:text-primary transition-colors"
          >
            Built with caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
