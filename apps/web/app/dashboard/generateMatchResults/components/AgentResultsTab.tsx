"use client";

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Copy, Download, CheckCircle, Star, Calendar, Clock } from 'lucide-react';
import { jobsArtifactsById } from '@/lib/api/job';
import { jobsSelectAsFinal } from '@/lib/api/agent';

interface Agent {
  id: string;
  name: string;
  icon: string;
  color: string;
  status: string;
  rating: number;
  successRate: number;
  assigned: string;
  duration: string;
  progress: number;
  retries: number;
  completed: boolean;
  isFinalSelected?: boolean;
  matchScore?: string;
  matchStatus?: string;
  artifacts?: Artifact[];
}

interface Artifact {
  id: number;
  agent_id: number;
  agent_name: string;
  type: string | null;
  content_uri: string | null;
  preview_text: string | null;
  product_files: ProductFile[];
  generation_time: number;
  status: string;
  created_at: string;
}

interface ProductFile {
  url: string;
  index: number;
  size_bytes: number;
}

interface AgentResultsTabProps {
  getStatusColor: (status: string) => string;
  getAgentIconColor: (color: string) => string;
  jobId: number;
}

export default function AgentResultsTab({ 
  jobId,
  getStatusColor, 
  getAgentIconColor,
}: AgentResultsTabProps) {
  const [refreshing, setRefreshing] = useState(false);

  const [matchedAgents, setMatchedAgents] = useState<any[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<any>(null);

  const [jobData, setJobData] = useState<any>(null);
  
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await jobsArtifactsById(jobId);
      console.log('API响应数据:', res.data);
      const { matched_agents, artifacts, job } = res.data;
      
      console.log('matched_agents:', matched_agents);
      console.log('artifacts:', artifacts);

      setJobData(job);
      
      // 将API数据转换为组件需要的格式
      setMatchedAgents(matched_agents.map((matchedAgent: any) => {
        // 查找该agent对应的artifacts
        const agentArtifacts = artifacts.filter((artifact: any) => 
          artifact.agent_id === matchedAgent.agent_id
        );
        
        console.log(`Agent ${matchedAgent.agent_id} 的 artifacts:`, agentArtifacts);
        
        // 从现有agents中找到对应的agent，保持原有属性
        const existingAgent = matchedAgents.find(agent => agent.id === matchedAgent.agent_id.toString());
        
        const updatedAgent = {
          ...existingAgent,
          id: matchedAgent.agent_id.toString(),
          name: matchedAgent.agent_name,
          matchScore: matchedAgent.match_score,
          matchStatus: matchedAgent.match_status,
          status: matchedAgent.match_status ,
          completed: matchedAgent.match_status !== 'in_progress',
          artifacts: agentArtifacts,
          // 保持原有属性或使用默认值
          icon: existingAgent?.icon || matchedAgent.agent_name.charAt(0).toUpperCase(),
          color: existingAgent?.color || 'blue',
          rating: existingAgent?.rating || 4.5,
          successRate: existingAgent?.successRate || 85,
          assigned: existingAgent?.assigned || '2025-01-19',
          duration: existingAgent?.duration || '2m 30s',
          progress: existingAgent?.progress || 100,
          retries: existingAgent?.retries || 0,
        };

        console.log(`更新后的 agent ${matchedAgent.agent_id}:`, updatedAgent);
        return updatedAgent;
      }))
      
      console.log('所有更新后的agents:', matchedAgents);
      
      // 更新agents数据
    } catch (error) {
      console.error('刷新数据失败:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSelectAsFinal = async (agentId: string) => {
    try {
      const res = await jobsSelectAsFinal(jobId, Number(agentId));
      console.log('API响应数据:', res.data);
      handleRefresh();
    } catch (error) {
      console.error('选择为最终代理失败:', error);
    }
  };
  

  const completedCount = matchedAgents.filter(agent => agent.completed).length;

  useEffect(() => {
    if (matchedAgents.length > 0) {
      setSelectedAgent(matchedAgents[0]);
    } else {
      setSelectedAgent(null);
    }
  }, [matchedAgents]);
  useEffect(() => {
    handleRefresh()
  }, [jobId]);

  return (
    <div className="p-6">
      {/* 标题和刷新按钮 */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Agent Results ({completedCount} completed)
        </h2>
        <Button 
          variant="outline" 
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center space-x-2"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {/* 代理选择区域 */}
      <div className="mb-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Select Agent to View Result:</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {matchedAgents.map((agent) => (
            <div
              key={agent.id}
              onClick={() => setSelectedAgent(agent)}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedAgent?.id === agent.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold ${getAgentIconColor(agent.color)}`}>
                  {agent?.icon}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{agent?.name}</h4>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge className={`text-xs ${getStatusColor(agent.status)}`}>
                      {agent?.status === 'Completed' && <CheckCircle className="w-3 h-3 mr-1" />}
                      {agent?.status}
                    </Badge>
                    {agent?.matchScore && (
                      <Badge variant="outline" className="text-xs">
                        Score: {agent?.matchScore}%
                      </Badge>
                    )}
                    {agent?.matchStatus && (
                      <Badge 
                        className={`text-xs ${
                          agent?.matchStatus === 'accepted' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {agent?.matchStatus}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 选中的代理详情 */}
      <div className="bg-gray-50 rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${getAgentIconColor(selectedAgent?.color)}`}>
              {selectedAgent?.icon}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{selectedAgent?.name}</h3>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span>Rating: {selectedAgent?.rating}/5.0</span>
                <span>Success Rate: {selectedAgent?.successRate}%</span>
                {selectedAgent?.matchScore && (
                  <span>Match Score: {selectedAgent?.matchScore}%</span>
                )}
                {selectedAgent?.artifacts && (
                  <span>Artifacts: {selectedAgent?.artifacts?.length}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Badge className={`${getStatusColor(selectedAgent?.status)}`}>
              {selectedAgent?.status}
            </Badge>
            {['matched', 'in_progress'].includes(jobData?.status) && (
              <Button className="bg-yellow-500 hover:bg-yellow-600 text-white" onClick={() => handleSelectAsFinal(selectedAgent?.id)}>
                <Star className="w-4 h-4 mr-2" />
                Select as Final
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {/* <div>
            <span className="text-gray-600">Assigned:</span>
            <div className="flex items-center space-x-1 mt-1">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="font-medium">{selectedAgent?.assigned}</span>
            </div>
          </div> */}
          <div>
            <span className="text-gray-600">Duration:</span>
            <div className="flex items-center space-x-1 mt-1">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="font-medium">{selectedAgent?.duration}</span>
            </div>
          </div>
          <div>
            <span className="text-gray-600">Progress:</span>
            <div className="mt-1">
              <span className="font-medium">{selectedAgent?.progress}%</span>
            </div>
          </div>
          <div>
            <span className="text-gray-600">Retries:</span>
            <div className="mt-1">
              <span className="font-medium">{selectedAgent?.retries}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 执行结果 */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Execution Result</h3>
          {/* <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div> */}
        </div>
        
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Image AI Agent Generated images</h4>
        </div>

        {/* 显示生成的图片 */}
        {(() => {
          console.log('当前选中的agent:', selectedAgent);
          console.log('selectedAgent.artifacts:', selectedAgent?.artifacts);
          return null;
        })()}
        
        {/* 临时测试数据 - 如果selectedAgent没有artifacts，使用测试数据 */}
        {/* {(() => {
          if (!selectedAgent.artifacts || selectedAgent.artifacts.length === 0) {
            console.log('没有artifacts，使用测试数据');
            const testArtifacts = [{
              id: 999,
              agent_id: parseInt(selectedAgent.id),
              agent_name: selectedAgent.name,
              type: null,
              content_uri: null,
              preview_text: null,
              product_files: [{
                url: "https://pub-386731fd88bd4ce79043ea68d15bd5fe.r2.dev/images/task_1760846010020_-BJOqpul/1760846016086_1.png",
                index: 1,
                size_bytes: 1468056
              }],
              generation_time: 7,
              status: "completed",
              created_at: "2025-10-19T03:53:37.319Z"
            }];
            selectedAgent.artifacts = testArtifacts;
          }
          return null;
        })()} */}
        
        {selectedAgent?.artifacts && selectedAgent?.artifacts.length > 0 ? (
          <div className="space-y-4">
            {selectedAgent?.artifacts.map((artifact: any, artifactIndex: any) => (
              <div key={artifact.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-700">Artifact #{artifact.id}</span>
                    <Badge className={`text-xs ${artifact?.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {artifact.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500">
                    Generation time: {artifact?.generation_time}s
                  </div>
                </div>
                
                {(() => {
                  console.log(`Artifact ${artifact?.id} 的 product_files:`, artifact?.product_files);
                  return null;
                })()}
                {artifact?.product_files && artifact?.product_files?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {artifact?.product_files.map((file: any, fileIndex: any) => {
                      console.log(`文件 ${fileIndex}:`, file);
                      return (
                        <div key={fileIndex} className="bg-white rounded-lg p-3 border">
                        <div className="aspect-square rounded-lg overflow-hidden mb-2">
                          <img 
                            src={file?.url} 
                            alt={`Generated image ${file?.index}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              // 图片加载失败时的处理
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                parent.innerHTML = `
                                  <div class="w-full h-full bg-gray-200 flex items-center justify-center">
                                    <div class="text-center text-gray-500">
                                      <svg class="w-8 h-8 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                                        <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
                                      </svg>
                                      <p class="text-xs">Image failed to load</p>
                                    </div>
                                  </div>
                                `;
                              }
                            }}
                          />
                        </div>
                        <div className="text-xs text-gray-600">
                          <p>Index: {file?.index}</p>
                          <p>Size: {(file?.size_bytes / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                        <div className="mt-2 flex space-x-1">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={() => window.open(file?.url, '_blank')}
                          >
                            <Download className="w-3 h-3 mr-1" />
                            View
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={() => navigator.clipboard.writeText(file?.url)}
                          >
                            <Copy className="w-3 h-3 mr-1" />
                            Copy URL
                          </Button>
                        </div>
                      </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <div className="text-gray-500">
                      <svg className="w-12 h-12 mx-auto mb-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                      </svg>
                      <p className="text-sm font-medium">No images generated yet</p>
                      <p className="text-xs">This artifact is still processing</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <div className="text-gray-500">
              <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
              </svg>
              <p className="text-lg font-medium">No artifacts available</p>
              <p className="text-sm">This agent hasn't generated any artifacts yet</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
