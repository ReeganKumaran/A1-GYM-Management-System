interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: string;
}

const colorMap: Record<string, { bg: string; border: string; text: string }> = {
  orange: {
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    text: "text-orange-400",
  },
  green: {
    bg: "bg-green-500/10",
    border: "border-green-500/30",
    text: "text-green-400",
  },
  blue: {
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    text: "text-blue-400",
  },
  purple: {
    bg: "bg-purple-500/10",
    border: "border-purple-500/30",
    text: "text-purple-400",
  },
  red: {
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    text: "text-red-400",
  },
  yellow: {
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/30",
    text: "text-yellow-400",
  },
};

export default function DashboardCard({
  title,
  value,
  icon,
  color,
}: DashboardCardProps) {
  const colors = colorMap[color] || colorMap.orange;

  return (
    <div
      className={`rounded-xl border ${colors.border} ${colors.bg} p-5 shadow-sm hover:shadow-md transition-shadow`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-300">{title}</p>
        <div
          aria-hidden="true"
          className={`flex shrink-0 items-center justify-center w-10 h-10 rounded-lg ${colors.bg} ${colors.text}`}
        >
          <span className="text-xl">{icon}</span>
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-white break-words">{value}</p>
    </div>
  );
}
