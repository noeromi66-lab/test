import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, X, TrendingUp, DollarSign, Calendar, Award } from "lucide-react";
import { ReactNode } from "react";

// Enhanced comparison table for prop firms
export const ComparisonTable = ({ data }: { data: any }) => {
  if (!data.headers || !data.rows) return null;
  
  return (
    <div className="my-8 overflow-hidden rounded-xl border border-border shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="bg-gradient-to-r from-primary/20 to-amber-500/20 border-b-2 border-primary/30">
              {data.headers.map((header: string, idx: number) => (
                <th key={idx} className="px-6 py-4 text-left font-bold text-foreground">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row: any[], rowIdx: number) => (
              <tr key={rowIdx} className="border-b border-border hover:bg-muted/30 transition-colors">
                {row.map((cell: any, cellIdx: number) => (
                  <td key={cellIdx} className="px-6 py-4 text-foreground/90">
                    {typeof cell === 'boolean' ? (
                      cell ? (
                        <Check className="w-5 h-5 text-green-500" />
                      ) : (
                        <X className="w-5 h-5 text-red-500" />
                      )
                    ) : (
                      cell
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Timeline/milestone component
export const Timeline = ({ items }: { items: Array<{ week: string; milestone: string; details?: string }> }) => (
  <div className="my-8 space-y-4">
    {items.map((item, index) => (
      <Card key={index} className="p-6 bg-gradient-to-r from-card to-card/50 border-l-4 border-primary hover:shadow-glow transition-all">
        <div className="flex items-start gap-4">
          <div className="shrink-0 w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/40">
            <Calendar className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Badge className="bg-primary/20 text-primary border-primary/30">{item.week}</Badge>
              <h3 className="text-lg font-bold text-foreground">{item.milestone}</h3>
            </div>
            {item.details && (
              <p className="text-foreground/80 leading-relaxed">{item.details}</p>
            )}
          </div>
        </div>
      </Card>
    ))}
  </div>
);

// Stats/metrics cards
export const StatsGrid = ({ stats }: { stats: Array<{ label: string; value: string; icon?: string }> }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 my-8">
    {stats.map((stat, index) => (
      <Card key={index} className="p-6 bg-gradient-to-br from-primary/10 to-amber-500/10 border-primary/30 hover:shadow-glow transition-all">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
            {stat.icon === 'trending' && <TrendingUp className="w-6 h-6 text-primary" />}
            {stat.icon === 'dollar' && <DollarSign className="w-6 h-6 text-primary" />}
            {stat.icon === 'award' && <Award className="w-6 h-6 text-primary" />}
            {!stat.icon && <TrendingUp className="w-6 h-6 text-primary" />}
          </div>
          <div>
            <div className="text-3xl font-bold text-foreground">{stat.value}</div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </div>
        </div>
      </Card>
    ))}
  </div>
);

// Comparison cards for prop firms
export const ComparisonCards = ({ firms }: { firms: Array<{ name: string; pros: string[]; cons: string[]; bestFor: string }> }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-8">
    {firms.map((firm, index) => (
      <Card key={index} className="p-6 bg-card hover:shadow-glow transition-all border-border">
        <h3 className="text-2xl font-bold text-foreground mb-4 pb-3 border-b border-border flex items-center gap-2">
          <Award className="w-6 h-6 text-primary" />
          {firm.name}
        </h3>
        
        <div className="mb-4">
          <h4 className="text-sm font-bold text-green-400 mb-2 flex items-center gap-2">
            <Check className="w-4 h-4" /> Pros
          </h4>
          <ul className="space-y-1.5">
            {firm.pros.map((pro, idx) => (
              <li key={idx} className="text-sm text-foreground/80 flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mb-4">
          <h4 className="text-sm font-bold text-red-400 mb-2 flex items-center gap-2">
            <X className="w-4 h-4" /> Cons
          </h4>
          <ul className="space-y-1.5">
            {firm.cons.map((con, idx) => (
              <li key={idx} className="text-sm text-foreground/80 flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✗</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-3 border-t border-border">
          <p className="text-sm text-muted-foreground">
            <span className="font-bold text-primary">Best for:</span> {firm.bestFor}
          </p>
        </div>
      </Card>
    ))}
  </div>
);

// Information box/callout
export const InfoBox = ({ title, children, variant = "info" }: { title: string; children: ReactNode; variant?: "info" | "success" | "warning" }) => {
  const variants = {
    info: "from-blue-500/10 to-blue-600/10 border-blue-500/30",
    success: "from-green-500/10 to-green-600/10 border-green-500/30",
    warning: "from-amber-500/10 to-amber-600/10 border-amber-500/30"
  };

  return (
    <Card className={`my-6 p-6 bg-gradient-to-br ${variants[variant]} border-2 shadow-lg`}>
      <h4 className="text-lg font-bold text-foreground mb-3">{title}</h4>
      <div className="text-foreground/90 leading-relaxed">
        {children}
      </div>
    </Card>
  );
};

// Pricing/cost breakdown
export const PricingBreakdown = ({ items }: { items: Array<{ item: string; cost: string; description?: string }> }) => (
  <div className="my-8 space-y-3">
    {items.map((item, index) => (
      <Card key={index} className="p-5 bg-card hover:border-primary/30 transition-colors border-border">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h4 className="font-bold text-foreground mb-1">{item.item}</h4>
            {item.description && (
              <p className="text-sm text-muted-foreground">{item.description}</p>
            )}
          </div>
          <div className="text-2xl font-bold text-primary">{item.cost}</div>
        </div>
      </Card>
    ))}
  </div>
);