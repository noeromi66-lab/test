import { CheckCircle, Loader2 } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gradient-dark flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
      </div>

      <div className="relative z-10 text-center space-y-8">
        <div className="relative flex justify-center mb-8">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 bg-gradient-gold rounded-full blur-3xl opacity-40 animate-pulse" />
          </div>
          <div className="relative bg-gradient-gold p-6 rounded-3xl shadow-glow">
            <svg className="w-16 h-16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" fill="currentColor" className="text-primary-foreground" />
            </svg>
          </div>
        </div>

        <div>
          <h2 className="text-3xl font-bold bg-gradient-gold bg-clip-text text-transparent mb-2">
            Initializing AI Trading System
          </h2>
          <p className="text-muted-foreground">
            Preparing your market intelligence dashboard...
          </p>
        </div>

        <div className="bg-card/50 backdrop-blur-xl rounded-2xl border border-primary/10 p-8 max-w-md mx-auto space-y-4">
          <div className="flex items-center gap-4 p-4 bg-success/10 border border-success/30 rounded-xl">
            <CheckCircle className="w-6 h-6 text-success flex-shrink-0" />
            <div className="text-left flex-1">
              <div className="font-semibold text-success">Ready for SMC/ICT Strategy</div>
              <div className="text-xs text-muted-foreground">Smart Money Concepts initialized</div>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-success/10 border border-success/30 rounded-xl">
            <CheckCircle className="w-6 h-6 text-success flex-shrink-0" />
            <div className="text-left flex-1">
              <div className="font-semibold text-success">Ready for Asian/Killzone Strategy</div>
              <div className="text-xs text-muted-foreground">Session analysis active</div>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-primary/10 border border-primary/30 rounded-xl animate-pulse">
            <Loader2 className="w-6 h-6 text-primary flex-shrink-0 animate-spin" />
            <div className="text-left flex-1">
              <div className="font-semibold text-primary">Loading Equilibrium Strategy</div>
              <div className="text-xs text-muted-foreground">Calibrating Fibonacci levels...</div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2">
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
}
