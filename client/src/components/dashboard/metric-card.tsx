import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  change?: number;
  description?: string;
  progressColor?: string;
  className?: string;
}

export function MetricCard({
  title,
  value,
  icon,
  change,
  description,
  progressColor = "bg-primary-500",
  className,
}: MetricCardProps) {
  const isPositiveChange = typeof change === "number" ? change > 0 : false;
  const changeBg = isPositiveChange ? "bg-success-50" : "bg-error-50";
  const changeColor = isPositiveChange ? "text-success-500" : "text-error-500";
  const changeIcon = isPositiveChange ? "ri-arrow-up-line" : "ri-arrow-down-line";

  return (
    <div className={cn("bg-white border border-gray-200 rounded-lg p-5", className)}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-600">{title}</span>
        {icon}
      </div>
      <div className="flex items-end">
        <div className="text-2xl font-semibold text-gray-900">{value}</div>
        {typeof change === "number" && (
          <div
            className={`ml-2 px-2 py-1 rounded text-xs font-medium ${changeBg} ${changeColor} flex items-center`}
          >
            <i className={`${changeIcon} mr-1`}></i>
            {Math.abs(change).toFixed(1)}%
          </div>
        )}
      </div>
      {description && <div className="text-xs text-gray-500 mt-1">{description}</div>}
      {typeof value === "number" && (
        <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`${progressColor} h-full rounded-full`}
            style={{ width: `${typeof value === 'number' ? Math.min(100, Math.max(0, value)) : 0}%` }}
          ></div>
        </div>
      )}
    </div>
  );
}

export default MetricCard;
