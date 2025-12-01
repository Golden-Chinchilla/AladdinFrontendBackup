import { Bot } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  showIcon?: boolean;
}

export function EmptyState({ title, description, showIcon = true }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6">
      {showIcon && (
        <div className="w-24 h-24 mb-6 relative">
          {/* 渐变背景圆形 */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-100 via-green-100 to-red-100"></div>
          {/* 机器人图标 */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
              <Bot className="w-8 h-8 text-gray-500" />
            </div>
          </div>
        </div>
      )}
      
      <h3 className="text-xl font-semibold text-gray-900 mb-2 text-center">
        {title}
      </h3>
      <p className="text-gray-500 text-center max-w-md leading-relaxed">
        {description}
      </p>
    </div>
  );
}
