"use client";

import { X, Star, Loader2 } from "lucide-react";
import { Agent, attachAgentToUser } from "@/lib/api";
import { useGetAgent } from "@/hooks/use-agents";
import { useEffect, useState } from "react";
import { callEmploymentContract, checkWalletConnection, getSigner, createEmploymentDirect, debugCreateEmployment, depositToContract, checkUSDTStatus, approveUSDT, testContractBasic, debugDeposit } from "@/lib/contract";
import { useAtom } from "jotai";
import { userAtom } from "@/lib/atoms/user";
interface AgentDetailModalProps {
  agent: Agent | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AgentDetailModal({ agent, isOpen, onClose }: AgentDetailModalProps) {
  const [isContractCalling, setIsContractCalling] = useState(false);
  const [contractError, setContractError] = useState<string | null>(null);
  const [needsDeposit, setNeedsDeposit] = useState(false);
  const [depositAmount, setDepositAmount] = useState<string>('');
  const [needsApproval, setNeedsApproval] = useState(false);
  const [usdtStatus, setUsdtStatus] = useState<any>(null);
  const [userInfo, setUserInfo] = useAtom(userAtom);
  // 使用useGetAgent hook获取agent详情
  const { data: agentDetail, isLoading: isAgentLoading, error: agentError } = useGetAgent(
    agent?.id || 0
  );

  // 重置状态当模态框关闭时
  useEffect(() => {
    if (!isOpen) {
      setContractError(null);
    }
  }, [isOpen]);

  // 处理支付和开始使用
  const handlePayAndUse = async () => {
    if (!displayAgent) return;
    
    setIsContractCalling(true);
    setContractError(null);
    
    try {
      // 如果price为0，直接调用/attach接口，不调用合约
      if (displayAgent.price === "0") {
        console.log('Free agent detected, calling /attach interface directly');
        
        const result = await attachAgentToUser(
          displayAgent.id,
          Number(userInfo?.userId) || 0
        );
        
        console.log('Free agent attached successfully:', result);
        alert('Successfully started using the free agent!');
        onClose();
        return;
      }
      
      // 付费agent需要调用合约
      // 第一步：检查钱包连接
      const isConnected = await checkWalletConnection();
      if (!isConnected) {
        throw new Error('Please connect your wallet first');
      }
      
      // 第二步：获取签名者
      const signer = await getSigner();
      
      // 第三步：检查agent是否有hash_id
      if (!displayAgent.hash_id) {
        throw new Error('Agent hash_id not found. Please ensure the agent is properly registered.');
      }
      
      // 第四步：直接调用合约的createEmployment方法
      console.log('Calling contract createEmployment for agent:', displayAgent.id);
      console.log('Agent hash_id:', displayAgent.hash_id);
      console.log('Price:', displayAgent.price);
      
      // 先进行调试
      await debugCreateEmployment(displayAgent.hash_id, displayAgent.price, signer);
      
      const tx = await createEmploymentDirect(
        displayAgent.hash_id, // 使用agent的hash_id
        displayAgent.price,   // agent的price
        signer,
        displayAgent.id,      // agentId
        Number(userInfo?.userId) || undefined // requesterId (假设这是用户ID)
      );
      console.log('Contract transaction sent:', tx.hash);
      
      // 注意：合约交易确认和后端API调用现在在createEmploymentDirect内部处理
      // 不需要在这里重复调用
      
      // 成功后显示成功消息并关闭模态框
      alert('Successfully started using the agent!');
      onClose();
    } catch (error) {
      console.error('Payment error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Payment failed';
      
      // 检查是否需要存款
      if (errorMessage.includes('Insufficient balance')) {
        setNeedsDeposit(true);
        setDepositAmount(displayAgent.price);
        setContractError('Insufficient balance. Please deposit USDT to the contract first.');
      } else {
        setContractError(errorMessage);
      }
    } finally {
      setIsContractCalling(false);
    }
  };

  const handleTestContract = async () => {
    try {
      const signer = await getSigner();
      await testContractBasic(signer);
      await checkUSDTStatus(signer);
      
      // 如果有存款金额，也测试存款
      if (depositAmount) {
        await debugDeposit(depositAmount, signer);
      }
    } catch (error) {
      console.error('Contract test failed:', error);
      setContractError(error instanceof Error ? error.message : 'Contract test failed');
    }
  };

  const handleDeposit = async () => {
    if (!depositAmount || !displayAgent) return;
    
    setIsContractCalling(true);
    setContractError(null);
    
    try {
      const signer = await getSigner();
      console.log(depositAmount, 'depositAmount')
      console.log(signer, 'signer')
      const tx = await depositToContract(depositAmount, signer);
      
      console.log('Deposit transaction sent:', tx.hash);
      await tx.wait();
      console.log('Deposit confirmed:', tx.hash);
      
      // 存款成功后，重新尝试支付
      setNeedsDeposit(false);
      await handlePayAndUse();
      
    } catch (error) {
      console.error('Deposit error:', error);
      setContractError(error instanceof Error ? error.message : 'Deposit failed');
    } finally {
      setIsContractCalling(false);
    }
  };

  if (!isOpen || !agent) return null;

  // 使用获取到的agent详情数据，如果没有则使用原始数据
  const displayAgent = agentDetail || agent;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div 
        className="absolute inset-0 bg-white/30 "
        onClick={onClose}
      />
      
      {/* 模态框内容 */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        <div className="p-8">
          {/* 加载状态 */}
          {isAgentLoading && (
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-2 rounded-full">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Loading agent details...</span>
            </div>
          )}

          {/* 代理概览 */}
          <div className="flex items-start gap-6 mb-8">
            {/* 头像 */}
            <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-white">{displayAgent.name.charAt(0).toUpperCase()}</span>
            </div>
            
            {/* 基本信息 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{displayAgent.name}</h1>
                <span className={`inline-block text-sm px-3 py-1 rounded-full ${
                  displayAgent.status === 'live' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {displayAgent.status}
                </span>
              </div>
              
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-sm text-gray-600">
                    {displayAgent.trials && displayAgent.trials.length > 0 
                      ? `${(displayAgent.trials.filter(t => t.status === 'completed').length / displayAgent.trials.length * 5).toFixed(1)} (${displayAgent.trials.length} trials)`
                      : 'No trials yet'
                    }
                  </span>
                </div>
              </div>
              
              <p className="text-gray-700 mb-4 leading-relaxed">
                {/* <strong>API Endpoint:</strong> {displayAgent.api_endpoint} */}
                {/* todo添加agent描述内容 */}
                {displayAgent.briefDescription}
              </p>
              
              <div className="flex items-center gap-2">
                <span className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                  {displayAgent.pricing_type}
                </span>
                <span className="inline-block bg-purple-100 text-purple-800 text-sm px-3 py-1 rounded-full">
                  {displayAgent.price} USDT
                </span>
              </div>
            </div>
          </div>

          {/* 标签部分 */}
          {displayAgent.tags && displayAgent.tags.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
                <h3 className="text-lg font-semibold text-gray-900">Tags</h3>
              </div>
              <div className="flex flex-wrap gap-3">
                {displayAgent.tags?.map((tag, index) => {
                  const colors = [
                    { bg: "bg-blue-100", text: "text-blue-800", dot: "bg-blue-500" },
                    { bg: "bg-green-100", text: "text-green-800", dot: "bg-green-500" },
                    { bg: "bg-purple-100", text: "text-purple-800", dot: "bg-purple-500" },
                    { bg: "bg-orange-100", text: "text-orange-800", dot: "bg-orange-500" },
                    { bg: "bg-pink-100", text: "text-pink-800", dot: "bg-pink-500" }
                  ];
                  const color = colors[index % colors.length]!;
                  
                  return (
                    <div key={index} className={`flex items-center gap-2 ${color.bg} px-3 py-2 rounded-full`}>
                      <div className={`w-2 h-2 ${color.dot} rounded-full`}></div>
                      <span className={`text-sm font-medium ${color.text}`}>{tag}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 试用信息部分 */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-gray-900">Trial Information</h3>
            </div>
            
            <div className="bg-white border-2 border-blue-200 rounded-xl p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-600 mb-1">Trial Calls</h4>
                  <p className="text-2xl font-bold text-blue-600">{displayAgent.trial_calls}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-600 mb-1">Trial Tokens</h4>
                  <p className="text-2xl font-bold text-blue-600">{displayAgent.trial_tokens}</p>
                </div>
              </div>
            </div>
          </div>

          {/* 定价模型部分 */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-gray-900">Pricing Model</h3>
            </div>
            
            <div className="bg-white border-2 border-green-200 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold">{displayAgent.price === "0" ? "FREE" : "PAID"}</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-900 mb-1">
                    {displayAgent.price === "0" ? "Free to Use" : `${displayAgent.price} USDT per ${displayAgent.pricing_type}`}
                  </h4>
                  <p className="text-gray-600 text-sm mb-3">
                    {displayAgent.price === "0" ? "No payment required, use directly" : "Pay per usage"}
                  </p>
                  <div className="text-3xl font-bold text-green-600 mb-4">
                    {displayAgent.price === "0" ? "Free" : `${displayAgent.price} USDT`}
                  </div>
                  {needsDeposit ? (
                    <div className="space-y-3">
                      <div className="text-sm text-red-600 mb-2">
                        Insufficient balance. Please deposit USDT to the contract first.
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(e.target.value)}
                          placeholder="Deposit amount"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                          step="0.01"
                          min="0"
                        />
                        <button
                          onClick={handleDeposit}
                          disabled={isContractCalling || !depositAmount}
                          className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400"
                        >
                          {isContractCalling ? "Depositing..." : "Deposit"}
                        </button>
                      </div>
                      {/* <button
                        onClick={handleTestContract}
                        className="w-full px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 text-sm"
                      >
                        Test Contract Connection
                      </button> */}
                    </div>
                  ) : (
                    <button 
                      onClick={ handlePayAndUse}
                      disabled={isContractCalling}
                      className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors cursor-pointer ${
                        displayAgent.price === "0" 
                          ? "bg-green-600 text-white hover:bg-green-700" 
                          : isContractCalling 
                            ? "bg-gray-400 text-white cursor-not-allowed"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      {isContractCalling ? "Processing..." : displayAgent.price === "0" ? "Use for Free" : "Pay & Start Using"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 错误显示 */}
          {contractError && (
            <div className="mb-4 p-4 bg-red-100 border border-red-300 rounded-lg">
              <p className="text-red-700 text-sm">{contractError}</p>
            </div>
          )}

          {/* 底部按钮 */}
          <div className="flex gap-4 pt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-200 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button 
              onClick={displayAgent.price === "0" ? undefined : handlePayAndUse}
              disabled={isContractCalling}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-colors cursor-pointer ${
                displayAgent.price === "0" 
                  ? "bg-green-600 text-white hover:bg-green-700" 
                  : isContractCalling 
                    ? "bg-gray-400 text-white cursor-not-allowed"
                    : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              {isContractCalling ? "Processing..." : displayAgent.price === "0" ? "Use for Free" : "Pay & Start Using"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
