import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUp, ArrowDown, Minus } from "lucide-react";

interface AnalyticsCardProps {
  title: string;
  value: string | number;
  delta?: number;
  description?: string;
}

export function AnalyticsCard({
  title,
  value,
  delta,
  description,
}: AnalyticsCardProps) {
  const getDeltaIcon = () => {
    if (delta === undefined) return null;
    if (delta > 0)
      return <ArrowUp className="w-4 h-4" aria-label="Increasing" />;
    if (delta < 0)
      return <ArrowDown className="w-4 h-4" aria-label="Decreasing" />;
    return <Minus className="w-4 h-4" aria-label="Stable" />;
  };

  const getDeltaText = () => {
    if (delta === undefined) return null;
    const sign = delta > 0 ? "+" : "";
    return `${sign}${delta}%`;
  };

  return (
    <Card className="border-black">
      <CardHeader>
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="text-3xl font-semibold font-mono tabular-nums">
            {value}
          </div>
          {delta !== undefined && (
            <div className="flex items-center gap-1 text-sm">
              {getDeltaIcon()}
              <span className="font-mono tabular-nums">{getDeltaText()}</span>
            </div>
          )}
          {description && (
            <p className="text-xs text-black/60">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
