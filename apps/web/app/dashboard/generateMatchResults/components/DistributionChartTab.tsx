"use client";

import { useState, useCallback, useEffect } from 'react';
import ReactFlow, { 
  Node, 
  Edge, 
  addEdge, 
  Connection, 
  useNodesState, 
  useEdgesState,
  Controls,
  Background,
  MiniMap
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Badge } from '@/components/ui/badge';
import { Flame, Star, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { jobsMatchesById } from '@/lib/api/job';

interface Match {
  id: number;
  job_id: number;
  agent_id: number;
  session_id: string | null;
  score: string;
  reason: string;
  matched_by: string;
  status: string;
  created_at: string;
}

interface JobData {
  job: {
    id: number;
    title: string;
    status: string;
  };
  matches: Match[];
}

interface DistributionChartTabProps {
  jobId: number;
}

export default function DistributionChartTab({ jobId }: DistributionChartTabProps) {
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [jobData, setJobData] = useState<JobData | null>(null);
  
  useEffect(() => {
    jobsMatchesById(jobId).then((res) => {
      setJobData(res.data);
    });
  }, [jobId]);
  // 创建节点和边的函数
  const createNodesAndEdges = () => {
    if (!jobData) return { nodes: [], edges: [] };

    // 创建主节点（Job）
    const jobNode: Node = {
      id: 'job',
      type: 'default',
      position: { x: 300, y: 200 },
      data: { 
        label: jobData.job.title,
        type: 'job',
        status: jobData.job.status
      },
      style: {
        background: '#3B82F6',
        color: 'white',
        border: '2px solid #1E40AF',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 'bold',
        width: 200,
        height: 60
      }
    };

    // 创建匹配节点
    const matchNodes: Node[] = jobData.matches.map((match, index) => {
      const isAccepted = match.status === 'accepted';
      const isRejected = match.status === 'rejected';
      const x = 100 + (index * 200);
      const y = 100;
      
      // 根据状态设置颜色
      let backgroundColor = '#6B7280'; // 默认灰色
      let borderColor = '#4B5563';
      let borderWidth = '2px';
      
      if (isAccepted) {
        backgroundColor = '#FCD34D'; // 黄色
        borderColor = '#F59E0B';
        borderWidth = '3px';
      } else if (isRejected) {
        backgroundColor = '#EF4444'; // 红色
        borderColor = '#DC2626';
        borderWidth = '3px';
      }
      
      return {
        id: `match-${match.id}`,
        type: 'default',
        position: { x, y },
        data: { 
          label: `Agent ${match.agent_id}`,
          type: 'match',
          match: match,
          isAccepted: isAccepted,
          isRejected: isRejected
        },
        style: {
          background: backgroundColor,
          color: 'white',
          border: `${borderWidth} solid ${borderColor}`,
          borderRadius: '8px',
          fontSize: '12px',
          fontWeight: 'bold',
          width: 120,
          height: 80
        }
      };
    });

    // 创建边
    const edges: Edge[] = jobData.matches.map((match) => {
      let label = 'SUGGESTED';
      let strokeColor = '#6B7280';
      let strokeWidth = 2;
      let labelColor = '#6B7280';
      
      if (match.status === 'accepted') {
        label = 'ACCEPTED';
        strokeColor = '#F59E0B';
        strokeWidth = 3;
        labelColor = '#F59E0B';
      } else if (match.status === 'rejected') {
        label = 'REJECTED';
        strokeColor = '#EF4444';
        strokeWidth = 3;
        labelColor = '#EF4444';
      }
      
      return {
        id: `job-match-${match.id}`,
        source: 'job',
        target: `match-${match.id}`,
        label: label,
        style: {
          stroke: strokeColor,
          strokeWidth: strokeWidth
        },
        labelStyle: {
          fill: labelColor,
          fontWeight: 'bold'
        }
      };
    });

    return {
      nodes: [jobNode, ...matchNodes],
      edges: edges
    };
  };

  const { nodes: initialNodes, edges: initialEdges } = createNodesAndEdges();

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // 当数据更新时，重新创建节点和边
  useEffect(() => {
    const { nodes: newNodes, edges: newEdges } = createNodesAndEdges();
    setNodes(newNodes);
    setEdges(newEdges);
  }, [jobData]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    console.log('Node clicked:', node);
  }, []);

  const acceptedCount = jobData?.matches.filter(match => match.status === 'accepted').length || 0;
  const suggestedCount = jobData?.matches.filter(match => match.status === 'suggested').length || 0;
  const rejectedCount = jobData?.matches.filter(match => match.status === 'rejected').length || 0;
  const totalMatches = jobData?.matches.length || 0;
  const acceptedMatches = jobData?.matches.filter(match => match.status === 'accepted') || [];
  const rejectedMatches = jobData?.matches.filter(match => match.status === 'rejected') || [];

  return (
    <div className="p-6">
      {/* 标题和描述 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Job Distribution Chart</h2>
        <p className="text-gray-600 mb-2">
          交互式可视化显示此工作与匹配代理的关系。
        </p>
        {acceptedMatches.length > 0 && (
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>已接受的匹配: {acceptedMatches.length} 个</span>
          </div>
        )}
      </div>

      {/* 关系图区域 */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">工作匹配分布图</h3>
          {acceptedMatches.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="font-medium text-orange-800">已接受匹配</span>
              </div>
              <p className="text-sm text-orange-700 mt-1">
                共 {acceptedMatches.length} 个代理被接受
              </p>
            </div>
          )}
        </div>

        {/* ReactFlow 图表 */}
        <div className="h-96 border border-gray-200 rounded-lg">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            fitView
            attributionPosition="bottom-left"
          >
            <Controls />
            <Background />
            <MiniMap 
              nodeColor={(node) => {
                if (node.data?.type === 'job') return '#3B82F6';
                return node.data?.isSelected ? '#F97316' : '#6B7280';
              }}
              nodeStrokeWidth={3}
              zoomable
              pannable
            />
          </ReactFlow>
        </div>

        {/* 图例 */}
        <div className="flex justify-between mt-4">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-yellow-400 rounded-full"></div>
              <span>已接受匹配</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gray-500 rounded-full"></div>
              <span>建议匹配</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <span>已拒绝匹配</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
              <span>工作</span>
            </div>
          </div>
          {selectedNode && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="text-sm text-blue-800">
                <strong>选中节点:</strong> {selectedNode.data?.label}
                {selectedNode.data?.type === 'match' && selectedNode.data?.match && (
                  <div className="mt-1 text-xs text-blue-600">
                    状态: {selectedNode.data.match.status} | 评分: {selectedNode.data.match.score} | 原因: {selectedNode.data.match.reason}
                  </div>
                )}
                {selectedNode.data?.type === 'job' && (
                  <div className="mt-1 text-xs text-blue-600">
                    工作状态: {selectedNode.data.status}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 统计信息卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 分布统计 */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">匹配统计</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">总匹配数:</span>
              <span className="font-medium text-blue-600">{totalMatches}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">已接受:</span>
              <span className="font-medium text-green-600">{acceptedCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">建议中:</span>
              <span className="font-medium text-orange-600">{suggestedCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">已拒绝:</span>
              <span className="font-medium text-red-600">{rejectedCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">接受率:</span>
              <span className="font-medium text-blue-600">
                {totalMatches > 0 ? Math.round((acceptedCount / totalMatches) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>

        {/* 已接受匹配详情 */}
        {acceptedMatches.length > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Flame className="w-5 h-5 text-orange-500" />
              <h3 className="text-lg font-semibold text-orange-800">已接受匹配</h3>
            </div>
            <div className="space-y-2">
              {acceptedMatches.map((match, index) => (
                <div key={match.id} className="bg-white rounded-lg p-3 border border-orange-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-orange-800">代理 {match.agent_id}</div>
                      <div className="text-sm text-orange-600">评分: {match.score}</div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      已接受
                    </Badge>
                  </div>
                  <div className="text-xs text-orange-600 mt-1">
                    原因: {match.reason}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 匹配概览 */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">匹配概览</h3>
          <div className="space-y-3">
            {jobData?.matches.map((match) => (
              <div key={match.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                    match.status === 'accepted' ? 'bg-yellow-500' : 
                    match.status === 'rejected' ? 'bg-red-500' : 'bg-gray-500'
                  }`}>
                    {match.agent_id}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">代理 {match.agent_id}</div>
                    <div className="text-xs text-gray-500">评分: {match.score}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">评分: {match.score}</span>
                  <Badge className={`text-xs ${
                    match.status === 'accepted' ? 'bg-yellow-100 text-yellow-800' : 
                    match.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {match.status === 'accepted' && <CheckCircle className="w-3 h-3 mr-1" />}
                    {match.status === 'suggested' && <Clock className="w-3 h-3 mr-1" />}
                    {match.status === 'rejected' && <AlertCircle className="w-3 h-3 mr-1" />}
                    {match.status === 'accepted' ? '已接受' : 
                     match.status === 'rejected' ? '已拒绝' : '建议中'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
