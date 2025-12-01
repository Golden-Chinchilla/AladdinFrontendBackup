import { Bot, Star } from "lucide-react";
import { Agent } from "@/lib/api";

interface AgentCardProps {
    agent: Agent;
    onClick?: () => void;
}

export function AgentCard({
    agent,
    onClick
}: AgentCardProps) {
    // 计算评分和评论数（基于trials数据）
    const totalTrials = agent.trials?.length || 0;
    const completedTrials = agent.trials?.filter(trial => trial.status === 'completed').length || 0;
    const rating = totalTrials > 0 ? (completedTrials / totalTrials) * 5 : 0;
    const reviewCount = totalTrials;

    // 获取价格显示
    const priceDisplay = agent.price === "0" ? "Free" : `${agent.price} USDT`;
    
    // 获取状态显示
    const statusDisplay = agent.status === "live" ? "Live" : "Draft";
    const statusColor = agent.status === "live" ? "text-green-600 bg-green-100" : "text-yellow-600 bg-yellow-100";

    return (
        <div 
            className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
            onClick={onClick}
        >
            <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Bot className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{agent.name}</h3>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm text-gray-600">{rating.toFixed(1)} ({reviewCount} trials)</span>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-2">ID: {agent.id}</p>
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mb-3">
                        {agent.pricing_type}
                    </span>
                </div>
            </div>

            {/* <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                API Endpoint: {agent.api_endpoint}
            </p> */}

            {agent.tags && agent.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                    {agent.tags.map((tag, index) => (
                        <span
                            key={index}
                            className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            )}

            <div className="flex items-center justify-between">
                <div className="text-sm">
                    <span className="text-gray-900 font-medium">{priceDisplay}</span>
                    <span className="ml-2 text-xs text-gray-500">
                        ({agent.trial_calls} trial calls)
                    </span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${statusColor}`}>
                    {statusDisplay}
                </span>
            </div>
        </div>
    );
}
