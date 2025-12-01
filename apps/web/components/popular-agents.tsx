"use client";

import { useState } from "react";
import { AgentCard } from "./agent-card";
import { AgentDetailModal } from "./agent-detail-modal";
import { EmptyState } from "./empty-state";
import { useAgents, useSearchAgents } from "@/hooks/use-agents";
import { Loader2 } from "lucide-react";
import { Agent } from "@/lib/api";
import { Button } from "@/components/ui/button";

interface PopularAgentsProps {
  searchQuery?: string;
  agentClassification?: string;
}

export function PopularAgents({ searchQuery = "", agentClassification }: PopularAgentsProps) {
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { data: agents, isLoading, error } = useAgents(agentClassification);
  const { data: searchResults, isLoading: isSearching, error: searchError } = useSearchAgents();
  
  // 如果有搜索查询，使用搜索结果，否则使用普通代理数据
  const displayAgents = searchQuery.trim() ? searchResults : agents;
  const isLoadingData = searchQuery.trim() ? isSearching : isLoading;
  const hasError = searchQuery.trim() ? searchError : error;

  const handleAgentClick = (agent: Agent) => {
    setSelectedAgent(agent);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAgent(null);
  };

  if (isLoadingData) {
    return (
      <section className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Popular Agents</h2>
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm text-gray-500">Loading...</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3 mb-2"></div>
                  <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-4/5"></div>
              </div>
              <div className="flex justify-between items-center">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (hasError) {
    return (
      <section className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Popular Agents</h2>
        </div>
        <div className="text-center py-12">
          <p className="text-red-500 mb-4">Failed to load popular agents. Please try again.</p>
          <Button 
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
        </div>
      </section>
    );
  }

  // 如果没有数据，显示空状态
  if (!displayAgents || displayAgents.length === 0) {
    const isSearching = searchQuery.trim().length > 0;
    const emptyTitle = isSearching ? "No popular agents found" : "No popular agents yet";
    const emptyDescription = isSearching 
      ? `No popular agents found for "${searchQuery}". Try adjusting your search terms or browse different categories.`
      : "Popular agents will appear here based on user engagement and ratings.";

    return (
      <section className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Popular Agents</h2>
          <span className="text-sm text-gray-500">0 results</span>
        </div>
        <EmptyState 
          title={emptyTitle}
          description={emptyDescription}
        />
      </section>
    );
  }

  return (
    <section className="mb-16">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Popular Agents</h2>
        <span className="text-sm text-gray-500">{displayAgents?.length || 0} results</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayAgents?.map((agent) => (
          <AgentCard 
            key={agent.id} 
            agent={agent}
            onClick={() => handleAgentClick(agent)}
          />
        ))}
      </div>
      
      {/* 代理详情模态框 */}
      <AgentDetailModal
        agent={selectedAgent}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </section>
  );
}
