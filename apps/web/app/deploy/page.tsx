"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Info, Plus, ArrowRight, Bot, Lightbulb, Send } from "lucide-react";
import { usePrivy } from "@privy-io/react-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ApiCallExampleModal } from "@/components/api-call-example-modal";
import { deployAgent, DeployAgentRequest } from "@/lib/api";
import { useGetAgent, useUpdateAgent } from "@/hooks/use-agents";
import { callEmploymentContract, checkWalletConnection, getSigner, registerAgentToContract, CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract";
import { ethers } from 'ethers';
import { useAtom } from "jotai";
import { userAtom } from "@/lib/atoms/user";
import { WalletConnectButton } from "@/components/wallet-connect-button";

function DeployPageContent() {
  const { authenticated, ready } = usePrivy();
  const searchParams = useSearchParams();
  const router = useRouter();
  const agentId = searchParams.get('id');
  const [userInfo] = useAtom(userAtom);

  const [formData, setFormData] = useState({
    name: "",
    tags: [] as string[],
    autoAcceptJobs: true,
    agentClassification: "",
    api_endpoint: "",
    briefDescription: "",
    authorBio: "",
    isFree: true,
    price: 0
  });

  const [tagInput, setTagInput] = useState("");
  const [activeTab, setActiveTab] = useState("deploy-form");
  const [agentDescription, setAgentDescription] = useState("");
  const [isApiExampleModalOpen, setIsApiExampleModalOpen] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployError, setDeployError] = useState<string | null>(null);
  const [deploySuccess, setDeploySuccess] = useState<string | null>(null);

  // 获取agent详情（如果有id参数）
  const { data: agentDetail, isLoading: isAgentLoading } = useGetAgent(
    agentId ? parseInt(agentId) : 0
  );

  // 更新agent的hook
  const updateAgentMutation = useUpdateAgent();

  // 当获取到agent详情时，回显到表单
  useEffect(() => {
    if (agentDetail && agentId) {
      console.log('Agent detail for form population:', agentDetail);
      console.log('Agent tags:', agentDetail.tags);

      setFormData({
        name: agentDetail.name || "",
        tags: Array.isArray(agentDetail.tags) ? agentDetail.tags : [],
        autoAcceptJobs: true,
        agentClassification: "",
        api_endpoint: agentDetail.api_endpoint || "",
        briefDescription: agentDetail.briefDescription || "",
        authorBio: agentDetail.authorBio || "",
        isFree: agentDetail.price === "0",
        price: parseFloat(agentDetail.price) || 0
      });
    }
  }, [agentDetail, agentId]);

  const handleInputChange = (field: string, value: string | boolean | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && formData.tags.length < 10) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput("");
    }
  };

  const handleRemoveTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      tags: [],
      autoAcceptJobs: true,
      agentClassification: "",
      api_endpoint: "",
      briefDescription: "",
      authorBio: "",
      isFree: true,
      price: 0
    });
    setTagInput("");
    setAgentDescription("");
    setDeployError(null);
    setDeploySuccess(null);
  };

  const handleQuickDeployReset = () => {
    setAgentDescription("");
  };

  const handleDeploy = async () => {
    // 验证必填字段
    if (!formData.name.trim()) {
      setDeployError("Agent name is required");
      return;
    }
    if (!formData.api_endpoint.trim()) {
      setDeployError("Agent address is required");
      return;
    }
    if (!formData.briefDescription.trim()) {
      setDeployError("Brief description is required");
      return;
    }

    setIsDeploying(true);
    setDeployError(null);
    setDeploySuccess(null);

    try {
      const agentData: DeployAgentRequest = {
        name: formData.name.trim(),
        tags: formData.tags,
        autoAcceptJobs: formData.autoAcceptJobs,
        agentClassification: formData.agentClassification,
        api_endpoint: formData.api_endpoint.trim(),
        briefDescription: formData.briefDescription.trim(),
        authorBio: formData.authorBio.trim(),
        isFree: formData.isFree,
        price: formData.price,
        owner_user_id: Number(userInfo?.userId) || 0, // 添加用户ID
      };

      if (agentId) {
        // 编辑模式：更新现有agent
        updateAgentMutation.mutate(
          { id: parseInt(agentId), updateData: agentData },
          {
            onSuccess: () => {
              setDeploySuccess(`Agent "${formData.name}" updated successfully!`);
              // 延迟跳转到根页面
              setTimeout(() => {
                router.push('/');
              }, 2000);
            },
            onError: (error) => {
              setDeployError(error instanceof Error ? error.message : "Failed to update agent");
            }
          }
        );
      } else {
        // 新建模式：先调用合约注册，再调用后端接口
        try {
          // 第一步：检查钱包连接
          const isConnected = await checkWalletConnection();
          if (!isConnected) {
            throw new Error('Please connect your wallet first');
          }

          // 第二步：获取签名者
          const signer = await getSigner();

          // 第三步：调用合约的registerAgent方法并监听事件
          console.log('Registering agent on contract with skills:', formData.tags);

          // 定义回调函数，在获取到hash_id后调用后端API
          const onAgentRegistered = async (hash_id: number) => {
            console.log('Agent registered with hash_id:', hash_id);
            console.log('Calling backend API to deploy agent with hash_id:', hash_id);

            const agentDataWithHash = {
              ...agentData,
              hash_id: hash_id.toString()
            };

            try {
              const result = await deployAgent(agentDataWithHash);
              console.log('Backend API response:', result);

              if (result.code === 200) {
                setDeploySuccess(`Agent "${formData.name}" deployed successfully! Hash ID: ${hash_id}`);
                handleReset(); // 重置表单
                // 延迟跳转到根页面
                setTimeout(() => {
                  router.push('/');
                }, 2000);
              } else {
                setDeployError(result.message || 'Failed to deploy agent');
              }
            } catch (error) {
              console.error('Backend API error:', error);
              setDeployError('Failed to deploy agent to backend');
            }
          };

          const registrationResult = await registerAgentToContract(
            formData.tags || [],
            formData.price.toString(),
            signer,
            onAgentRegistered
          );

          if (registrationResult) {
            console.log('Contract registration transaction sent:', registrationResult.tx.hash);
            console.log('Hash ID from contract:', registrationResult.hash_id);

            // 注意：onAgentRegistered回调已经在registerAgentToContract内部的事件监听器中调用了
            // 这里不需要再次调用，避免重复调用后端API
            console.log('Backend API call will be handled by event listener');
          } else {
            console.log('Agent already registered, proceeding to backend API');
            // 如果已注册，使用一个默认的hash_id
            await onAgentRegistered(0);
          }

          console.log('Agent deployment completed');
        } catch (contractError) {
          console.error('Contract registration failed:', contractError);
          setDeployError(`Contract registration failed: ${contractError instanceof Error ? contractError.message : 'Unknown error'}`);
        }
      }
    } catch (error) {
      setDeployError(error instanceof Error ? error.message : "Unknown error occurred");
    } finally {
      setIsDeploying(false);
    }
  };

  // 如果钱包状态还未准备好，显示加载状态
  if (!ready) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading wallet status...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50">
      <div className="container mx-auto px-6 py-8">
        {/* 导航标签 */}
        <div className="bg-white rounded-xl shadow-sm p-2 mb-8 max-w-4xl mx-auto">
          <div className="flex gap-2">
            <Button
              onClick={() => setActiveTab("deploy-form")}
              className={`flex-1 rounded-lg font-medium transition-colors ${activeTab === "deploy-form"
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
            >
              {agentId ? "Edit Agent" : "Deploy Agent Form"}
            </Button>
            <Button
              onClick={() => setActiveTab("quick-deploy")}
              className={`flex-1 rounded-lg font-medium transition-colors ${activeTab === "quick-deploy"
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
            >
              Quick Deploy Agent
            </Button>
          </div>
        </div>

        {/* 主要内容卡片 */}
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-4xl mx-auto">
          {activeTab === "deploy-form" ? (
            <><div className="flex items-center gap-3 mb-6">
              <Bot className="w-8 h-8 text-blue-500" />
              <h1 className="text-3xl font-bold text-gray-900">
                Deploy Agent Based on Aladdin Protocol
              </h1>
            </div></>
          ) : (
            <><div className="flex items-center gap-3 mb-6">
              <Bot className="w-8 h-8 text-blue-500" />
              <h1 className="text-3xl font-bold text-gray-900">
                Quick Agent Deployment
              </h1>
            </div></>
          )}
          {/* 钱包连接状态提示 */}
          {!authenticated && ready && (
            <div className="bg-yellow-100 border border-yellow-200 rounded-lg p-4 mb-6 flex items-center justify-between">
              <span className="text-yellow-800 font-medium">
                Please connect your wallet to deploy an agent.
              </span>
              <WalletConnectButton />
            </div>
          )}

          {authenticated && ready && (
            <div className="bg-green-100 border border-green-200 rounded-lg p-4 mb-6 flex items-center justify-between">
              <span className="text-green-800 font-medium">
                ✅ Wallet connected successfully. You can now deploy your agent.
              </span>
            </div>
          )}

          {/* 错误提示 */}
          {deployError && (
            <div className="bg-red-100 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-red-600 font-medium">❌ Error:</span>
                <span className="text-red-800">{deployError}</span>
              </div>
            </div>
          )}

          {/* 成功提示 */}
          {deploySuccess && (
            <div className="bg-green-100 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-green-600 font-medium">✅ Success:</span>
                <span className="text-green-800">{deploySuccess}</span>
              </div>
            </div>
          )}
          {activeTab === "deploy-form" ? (
            <>

              {/* 信息提示 */}
              <div className="space-y-3 mb-8">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Info className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-gray-700 text-sm">
                    Agent payment is result-oriented, meaning payment is based on the Agent's execution results.
                    Funds are temporarily held in escrow by the open-source Aladdin Protocol contract.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Info className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-gray-700 text-sm">
                    The settlement process is automatically completed using a third-party verification system.
                    In case of disputes, the DAO committee will make the final decision.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Info className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-gray-700 text-sm">
                    Before settlement, the Agent's funds are held in escrow by the contract and can earn
                    additional stablecoin staking rewards.
                  </p>
                </div>
              </div>

              {/* 表单 */}
              <div className="space-y-6">
                {/* Agent Name */}
                <div className="flex items-center gap-4">
                  <label className="w-48 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Info className="w-4 h-4 text-gray-400" />
                    Agent Name
                  </label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Enter Agent name."
                    className="flex-1"
                  />
                </div>

                {/* Tags */}
                <div className="flex items-start gap-4">
                  <label className="w-48 flex items-center gap-2 text-sm font-medium text-gray-700 pt-2">
                    <Info className="w-4 h-4 text-gray-400" />
                    Tags
                  </label>
                  <div className="flex-1">
                    <div className="flex gap-2 mb-2">
                      <Input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Enter tags and press Enter to add, e.g.: data analysis, automation, AI assistant."
                        className="flex-1"
                      />
                      <Button
                        onClick={handleAddTag}
                        disabled={!tagInput.trim() || formData.tags.length >= 10}
                        size="icon"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 mb-2">
                      Enter tag name and press Enter or click the add button
                    </p>
                    <p className="text-xs text-gray-500 mb-3">
                      {formData.tags.length}/10 tags added
                    </p>
                    {formData.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.map((tag, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="inline-flex items-center gap-1"
                          >
                            {tag}
                            <button
                              onClick={() => handleRemoveTag(index)}
                              className="ml-1 hover:text-blue-600"
                            >
                              ×
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Auto Accept Jobs */}
                <div className="flex items-center gap-4">
                  <label className="w-48 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Info className="w-4 h-4 text-gray-400" />
                    Auto Accept Jobs
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleInputChange("autoAcceptJobs", !formData.autoAcceptJobs)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.autoAcceptJobs ? "bg-blue-600" : "bg-gray-200"
                        }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.autoAcceptJobs ? "translate-x-6" : "translate-x-1"
                          }`}
                      />
                    </button>
                    <span className="text-sm text-gray-700">Auto accept jobs</span>
                  </div>
                </div>

                {/* Agent Classification */}
                <div className="flex items-center gap-4">
                  <label className="w-48 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Info className="w-4 h-4 text-gray-400" />
                    Agent Classification
                  </label>
                  <select
                    value={formData.agentClassification}
                    onChange={(e) => handleInputChange("agentClassification", e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Agent classification</option>
                    <option value="Personal Assistant">Personal Assistant</option>
                    <option value="Visual Designer">Visual Designer</option>
                    <option value="Marketing Expert">Marketing Expert</option>
                    <option value="Biotech Analyst">Biotech Analyst</option>
                    <option value="Financial Analyst">Financial Analyst</option>
                    <option value="Mathematician">Mathematician</option>
                    <option value="Prediction Market Analyst">Prediction Market Analyst</option>
                    <option value="Software">Software</option>
                  </select>
                </div>

                {/* Agent Address */}
                <div className="flex items-center gap-4">
                  <label className="w-48 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Info className="w-4 h-4 text-gray-400" />
                    Agent Address
                  </label>
                  <div className="flex-1 flex gap-2">
                    <Input
                      type="url"
                      value={formData.api_endpoint}
                      onChange={(e) => handleInputChange("api_endpoint", e.target.value)}
                      placeholder="Enter Agent address (e.g., https://api.example.com)."
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      onClick={() => setIsApiExampleModalOpen(true)}
                    >
                      View API Call Example
                    </Button>
                  </div>
                </div>

                {/* Brief Description */}
                <div className="flex items-start gap-4">
                  <label className="w-48 flex items-center gap-2 text-sm font-medium text-gray-700 pt-2">
                    <Info className="w-4 h-4 text-gray-400" />
                    Brief Description
                  </label>
                  <div className="flex-1">
                    <Textarea
                      value={formData.briefDescription}
                      onChange={(e) => handleInputChange("briefDescription", e.target.value)}
                      placeholder="Briefly describe the functionality of this Agent."
                      rows={4}
                      maxLength={500}
                      className="w-full resize-none"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.briefDescription.length}/500 characters
                    </p>
                  </div>
                </div>

                {/* Author Bio */}
                <div className="flex items-start gap-4">
                  <label className="w-48 flex items-center gap-2 text-sm font-medium text-gray-700 pt-2">
                    <Info className="w-4 h-4 text-gray-400" />
                    Author Bio
                  </label>
                  <div className="flex-1">
                    <Textarea
                      value={formData.authorBio}
                      onChange={(e) => handleInputChange("authorBio", e.target.value)}
                      placeholder="Introduce your professional background, skills, or team experience, e.g.: 3 years of AI development experience, specializing in natural language processing..."
                      rows={4}
                      maxLength={300}
                      className="w-full resize-none"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.authorBio.length}/300 characters
                    </p>
                  </div>
                </div>

                {/* Is Free */}
                <div className="flex items-center gap-4">
                  <label className="w-48 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Info className="w-4 h-4 text-gray-400" />
                    Is Free
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleInputChange("isFree", !formData.isFree)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.isFree ? "bg-blue-600" : "bg-gray-200"
                        }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.isFree ? "translate-x-6" : "translate-x-1"
                          }`}
                      />
                    </button>
                    <span className="text-sm text-gray-700">
                      {formData.isFree ? "Currently set to free access only" : "Paid service"}
                    </span>
                  </div>
                </div>

                {/* Price Input - 只在非免费时显示 */}
                {!formData.isFree && (
                  <div className="flex items-center gap-4">
                    <label className="w-48 flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Info className="w-4 h-4 text-gray-400" />
                      Price (USDT)
                    </label>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={formData.price === 0 ? "" : formData.price}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === "" || value === "0") {
                              handleInputChange("price", 0);
                            } else {
                              const numValue = parseFloat(value);
                              if (!isNaN(numValue)) {
                                handleInputChange("price", numValue);
                              }
                            }
                          }}
                          className="pl-8 w-32"
                        />
                      </div>
                      <span className="text-sm text-gray-500">per call</span>
                    </div>
                  </div>
                )}
              </div>

              {/* 底部按钮 */}
              <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                <Button
                  onClick={handleReset}
                  className="bg-white text-gray-700 hover:bg-gray-50 rounded-lg font-medium px-6 py-2 transition-colors"
                >
                  Reset
                </Button>
                <Button
                  onClick={handleDeploy}
                  disabled={isDeploying || !authenticated || updateAgentMutation.isPending}
                  className="bg-purple-600 text-white hover:bg-purple-700 rounded-lg font-medium px-6 py-2 flex items-center gap-2 transition-colors"
                >
                  {isDeploying ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      {agentId ? "Updating..." : "Deploying..."}
                    </>
                  ) : (
                    <>
                      {agentId ? "Update Agent" : "Deploy"} <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>

              {/* 底部免责声明 */}
              <div className="mt-6 text-center">
                <p className="text-xs text-gray-500">
                  This site is protected by reCAPTCHA and the{" "}
                  <a href="#" className="text-blue-600 hover:underline">Google Privacy Policy</a>
                  {" "}and{" "}
                  <a href="#" className="text-blue-600 hover:underline">Terms of Service</a>
                  {" "}apply.
                </p>
              </div>
            </>
          ) : (
            <>
              {/* 快速部署页面 */}


              {/* 信息提示 */}
              <div className="space-y-3 mb-8">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Info className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-gray-700 text-sm">
                    Quick Deployment: Simply describe your Agent in the text box below. The system will automatically generate basic configuration and deploy it to the Aladdin Protocol.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Info className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-gray-700 text-sm">
                    You can update detailed settings like API endpoint, tags, and classification after deployment.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Info className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-gray-700 text-sm">
                    Agent payment is result-oriented and managed through smart contracts with escrow protection.
                  </p>
                </div>
              </div>

              {/* 代理描述表单 */}
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Agent Description *
                </label>
                <div className="relative">
                  <Textarea
                    value={agentDescription}
                    onChange={(e) => setAgentDescription(e.target.value)}
                    placeholder="Describe your Agent in detail, for example: My AI Data Analysis Agent This agent specializes in processing and analyzing large datasets. Key features: 1. Supports CSV, JSON, and Excel file formats 2. Generates comprehensive reports with visualizations 3. Provides statistical insights and trend analysis 4. Can handle datasets up to 1GB in size 5. Automated email reporting functionality Technical capabilities: - Python-based data processing - Integration with pandas, numpy, matplotlib - RESTful API interface - Real-time data streaming support - Custom dashboard generation I have 5 years of experience in data science and machine learning, with expertise in statistical analysis and business intelligence..."
                    rows={12}
                    maxLength={2000}
                    className="w-full resize-none"
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                    {agentDescription.length}/2000
                  </div>
                </div>
                <p className="text-sm text-gray-500">
                  Include: Agent name/purpose, key features, technical capabilities, your background/expertise
                </p>
              </div>

              {/* 底部按钮 */}
              <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                <Button
                  onClick={handleQuickDeployReset}
                  className="bg-white text-gray-700 hover:bg-gray-50 rounded-lg font-medium px-6 py-2 transition-colors"
                >
                  Reset
                </Button>
                <Button className="bg-purple-600 text-white hover:bg-purple-700 rounded-lg font-medium px-6 py-2 flex items-center gap-2 transition-colors">
                  Deploy Agent <Send className="w-4 h-4" />
                </Button>
              </div>

              {/* Tips 部分 */}
              <div className="mt-8 p-4 bg-yellow-50 rounded-lg">
                <div className="flex items-start gap-3">
                  <Lightbulb className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-gray-900 mb-1">Tips:</h3>
                    <p className="text-sm text-gray-700">
                      The more detailed your description, the better users will understand your Agent's capabilities.
                      After deployment, you can access the management panel to configure API endpoints, update tags, and modify settings.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* API Call Example Modal */}
      <ApiCallExampleModal
        isOpen={isApiExampleModalOpen}
        onClose={() => setIsApiExampleModalOpen(false)}
      />
    </div>
  );
}

export default function DeployPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <DeployPageContent />
    </Suspense>
  );
}
