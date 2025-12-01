'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@aladdin/ui/components/card';
import { Button } from '@aladdin/ui/components/button';
import { Input } from '@aladdin/ui/components/input';
import { Textarea } from '@aladdin/ui/components/textarea';
import { Label } from '@aladdin/ui/components/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@aladdin/ui/components/select';
import { Switch } from '@aladdin/ui/components/switch';
import { Alert, AlertDescription } from '@aladdin/ui/components/alert';
import { Info, Tag, AlertCircle, Loader2 } from 'lucide-react';
import { approveToken, depositFunds } from '@/utils/ethers';
import { toast } from '@aladdin/ui/components/sonner';
import { jobsService } from '@/services/api/jobs';

interface JobFormProps {
  onSubmit?: (data: any) => Promise<void>;
  loading?: boolean;
}

export function JobForm(_props: JobFormProps = {}) {
  const router = useRouter();
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [paymentType, setPaymentType] = useState('');
  const [minBudget, setMinBudget] = useState('100');
  const [maxBudget, setMaxBudget] = useState('500');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState('');
  const [skillLevel, setSkillLevel] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [autoAssign, setAutoAssign] = useState(false);
  const [allowBidding, setAllowBidding] = useState(true);
  const [enableFundEscrow, setEnableFundEscrow] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddTag = () => {
    if (tagInput.trim() && tags.length < 10) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleRemoveTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const handleReset = () => {
    setJobTitle('');
    setCategory('');
    setDescription('');
    setTags([]);
    setTagInput('');
    setPaymentType('');
    setMinBudget('100');
    setMaxBudget('500');
    setDeadline('');
    setPriority('');
    setSkillLevel('');
    setDeliverables('');
    setAutoAssign(false);
    setAllowBidding(true);
    setEnableFundEscrow(true);
  };

  const handleSubmit = () => {
    const formData = {
      jobTitle,
      category,
      tags,
      description,
      paymentType,
      budget: {
        min: minBudget,
        max: maxBudget
      },
      deadline,
      priority,
      skillLevel,
      deliverables,
      advancedOptions: {
        autoAssign,
        allowBidding,
        enableFundEscrow,
      },
    };

    console.log('Form Data:', formData);
    // TODO: 实现区块链交互逻辑

    if (!jobTitle || !maxBudget) {
      toast.warning('请填写 Job 标题和预算!')
      return;
    }

    handleMetamask()
  };

  const handleMetamask = async () => {
    setIsSubmitting(true);
    try {
      // 使用最大预算作为托管金额
      const paymentAmount = maxBudget;

      // 1. 授权合约使用 USDT
      toast.info('Authorizing USDT...');
      const approveRes = await approveToken(paymentAmount);
      if (!approveRes.success) {
        throw new Error('USDT authorization failed: ' + approveRes.error);
      }
      console.log('✅ USDT 授权成功！交易哈希:', approveRes.txHash);

      // 2. 调用合约 deposit 方法托管资金
      toast.info('Depositing funds...');
      const depositRes = await depositFunds(paymentAmount);
      if (!depositRes || !depositRes.success) {
        throw new Error('Fund deposit failed');
      }
      console.log('✅ 资金托管成功！交易哈希:', depositRes.txHash);

      // 3. 将交易哈希发送给后端创建 Job
      const hash_id = depositRes.txHash;

      const jobPayload = {
        title: jobTitle,
        description: description || undefined,
        category: category || undefined,
        tags: tags.length > 0 ? tags : undefined,
        priority: priority || undefined,
        budget_min: minBudget ? parseFloat(minBudget) : undefined,
        budget_max: maxBudget ? parseFloat(maxBudget) : undefined,
        currency: 'USDT',
        skill_requirements: skillLevel || undefined,
        deliverables: deliverables || undefined,
        deadline: deadline || undefined,
        payment_type: paymentType || undefined,
        auto_assign: autoAssign,
        auto_match: autoAssign, // 自动匹配跟随自动分配
        allow_bidding: allowBidding,
        enable_escrow: enableFundEscrow,
        is_free: false, // 不是免费的，因为需要托管资金
        hash_id, // 区块链交易哈希
        status: 'open'
      };

      // console.log('准备发送给后端的数据:', jobPayload);
      toast.info('Creating job...');
      const result = await jobsService.createJob(jobPayload);
      console.log('✅ Job 创建成功！', result);

      // 如果返回了 job id，跳转到 jobs 列表页面
      if (result?.id) {
        toast.success('Job created successfully! Redirecting to jobs list...');
        router.push('/jobs');
        return;
      }

      // 重置表单
      handleReset();
      toast.success('Job created successfully!');

    } catch (err) {
      const error = err as Error;
      console.error('❌ 创建 Job 失败:', error);
      toast.error(error.message || 'Failed to create job. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-8xl mx-auto pt-2">
      {/* Main Form Card */}
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-0 shadow-lg">
        <CardContent className="p-6 sm:p-8">
          {/* Header */}
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Create Job</h1>
          {/* Warning Alert */}
          <Alert className="mb-4 bg-amber-50 border-amber-200 border">
            <AlertDescription className="text-amber-800">
              Please connect your wallet to create a job.
            </AlertDescription>
          </Alert>
          <div className="space-y-2 mb-6">
            <div className="flex items-start gap-2 text-sm text-blue-700">
              <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <p>
                After job posting, funds will be escrowed by{' '}
                <span className="font-semibold">Aladdin Protocol</span> smart contract to ensure
                transaction security.
              </p>
            </div>
            <div className="flex items-start gap-2 text-sm text-blue-700">
              <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <p>
                Upon task completion by AI Agent, the system will automatically verify results and
                release funds.
              </p>
            </div>
            <div className="flex items-start gap-2 text-sm text-blue-700">
              <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <p>
                In case of disputes, fair arbitration will be conducted by the DAO committee.
              </p>
            </div>
          </div>
          <div className="space-y-6">
            {/* Job Title */}
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
              <Label className="text-sm font-medium text-gray-700 pt-2">Job Title</Label>
              <div>
                <Input
                  placeholder="Enter job title, e.g.: Develop a data analysis tool"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  maxLength={100}
                  className="bg-gradient-to-r from-green-50 to-transparent border-gray-200"
                />
                <p className="text-xs text-gray-500 mt-1">{jobTitle.length}/100 characters</p>
              </div>
            </div>

            {/* Category */}
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
              <Label className="text-sm font-medium text-gray-700 pt-2">Category</Label>
              <div>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="w-full bg-gradient-to-r from-green-50 to-transparent border-gray-200">
                    <SelectValue placeholder="Select job category" />
                  </SelectTrigger>
                  <SelectContent align="start" className="bg-white border border-gray-200 shadow-lg">
                    <SelectItem value="development" className="px-4 py-2.5 cursor-pointer hover:bg-green-50">Development</SelectItem>
                    <SelectItem value="design" className="px-4 py-2.5 cursor-pointer hover:bg-green-50">Design</SelectItem>
                    <SelectItem value="data" className="px-4 py-2.5 cursor-pointer hover:bg-green-50">Data Analysis</SelectItem>
                    <SelectItem value="writing" className="px-4 py-2.5 cursor-pointer hover:bg-green-50">Writing</SelectItem>
                    <SelectItem value="marketing" className="px-4 py-2.5 cursor-pointer hover:bg-green-50">Marketing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Tags */}
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
              <div className="flex items-center gap-2 pt-2">
                <Tag className="h-4 w-4 text-gray-700" />
                <Label className="text-sm font-medium text-gray-700">Tags</Label>
                <Info className="h-4 w-4 text-gray-400" />
              </div>
              <div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter relevant tags and press Enter to add, e.g.: Python, Data Analysis, API"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="flex-1 bg-gradient-to-r from-green-50 to-transparent border-gray-200"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleAddTag}
                    disabled={tags.length >= 10 || !tagInput.trim()}
                    className="border-gray-300"
                  >
                    +
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Enter tag name and press Enter or click the add button
                </p>
                <p className="text-xs text-gray-500">{tags.length}/10 tags added</p>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-md text-sm"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(index)}
                          className="hover:text-blue-900 ml-1"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Detailed Description */}
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
              <Label className="text-sm font-medium text-gray-700 pt-2">
                Detailed Description
              </Label>
              <div>
                <Textarea
                  placeholder="Describe task requirements, technical specifications, expected outcomes in detail..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={2000}
                  rows={5}
                  className="bg-gradient-to-br from-green-50 via-transparent to-pink-50 border-gray-200 resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">{description.length}/2000 characters</p>
              </div>
            </div>

            {/* Payment Type */}
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
              <div className="flex items-center gap-2 pt-2">
                <Label className="text-sm font-medium text-gray-700">Payment Type</Label>
                <Info className="h-4 w-4 text-gray-400" />
              </div>
              <div>
                <Select value={paymentType} onValueChange={setPaymentType}>
                  <SelectTrigger className="w-full bg-gradient-to-r from-pink-50 to-transparent border-gray-200">
                    <SelectValue placeholder="Select payment type" />
                  </SelectTrigger>
                  <SelectContent align="start" className="bg-white border border-gray-200 shadow-lg">
                    <SelectItem value="fixed" className="px-4 py-2.5 cursor-pointer hover:bg-pink-50">Fixed Price</SelectItem>
                    <SelectItem value="hourly" className="px-4 py-2.5 cursor-pointer hover:bg-pink-50">Hourly Rate</SelectItem>
                    <SelectItem value="milestone" className="px-4 py-2.5 cursor-pointer hover:bg-pink-50">Milestone Based</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Budget Range */}
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
              <div className="flex items-center gap-2 pt-2">
                <Label className="text-sm font-medium text-gray-700">Budget Range</Label>
                <Info className="h-4 w-4 text-gray-400" />
              </div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Input
                    type="number"
                    value={minBudget}
                    onChange={(e) => setMinBudget(e.target.value)}
                    className="w-24 bg-white border-gray-200"
                  />
                  <span className="text-sm font-medium text-gray-700 w-16">USDT</span>
                </div>
                <span className="text-gray-500 hidden sm:inline">-</span>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Input
                    type="number"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                    className="w-24 bg-gradient-to-r from-green-50 to-transparent border-gray-200"
                  />
                  <span className="text-sm font-medium text-gray-700 w-16">USDT</span>
                </div>
              </div>
            </div>

            {/* Deadline */}
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
              <Label className="text-sm font-medium text-gray-700 pt-2">Deadline</Label>
              <Input
                type="date"
                placeholder="年/月/日"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="bg-gradient-to-br from-blue-50 to-green-50 border-gray-200"
              />
            </div>

            {/* Priority */}
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
              <div className="flex items-center gap-2 pt-2">
                <AlertCircle className="h-4 w-4 text-gray-700" />
                <Label className="text-sm font-medium text-gray-700">Priority</Label>
                <Info className="h-4 w-4 text-gray-400" />
              </div>
              <div>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="w-full bg-gradient-to-r from-blue-50 to-transparent border-gray-200">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent align="start" className="bg-white border border-gray-200 shadow-lg">
                    <SelectItem value="low" className="px-4 py-2.5 cursor-pointer hover:bg-blue-50">Low</SelectItem>
                    <SelectItem value="medium" className="px-4 py-2.5 cursor-pointer hover:bg-blue-50">Medium</SelectItem>
                    <SelectItem value="high" className="px-4 py-2.5 cursor-pointer hover:bg-blue-50">High</SelectItem>
                    <SelectItem value="urgent" className="px-4 py-2.5 cursor-pointer hover:bg-blue-50">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Skill Requirements */}
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
              <div className="flex items-center gap-2 pt-2">
                <Label className="text-sm font-medium text-gray-700">Skill Requirements</Label>
                <Info className="h-4 w-4 text-gray-400" />
              </div>
              <div>
                <Select value={skillLevel} onValueChange={setSkillLevel}>
                  <SelectTrigger className="w-full bg-gradient-to-r from-green-50 to-transparent border-gray-200">
                    <SelectValue placeholder="Select required skill level" />
                  </SelectTrigger>
                  <SelectContent align="start" className="bg-white border border-gray-200 shadow-lg">
                    <SelectItem value="beginner" className="px-4 py-2.5 cursor-pointer hover:bg-green-50">Beginner</SelectItem>
                    <SelectItem value="intermediate" className="px-4 py-2.5 cursor-pointer hover:bg-green-50">Intermediate</SelectItem>
                    <SelectItem value="advanced" className="px-4 py-2.5 cursor-pointer hover:bg-green-50">Advanced</SelectItem>
                    <SelectItem value="expert" className="px-4 py-2.5 cursor-pointer hover:bg-green-50">Expert</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Deliverable Requirements */}
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
              <Label className="text-sm font-medium text-gray-700 pt-2">
                Deliverable Requirements
              </Label>
              <div>
                <Textarea
                  placeholder="Clearly list expected deliverables, e.g.: Complete source code, deployment documentation, user manual, etc."
                  value={deliverables}
                  onChange={(e) => setDeliverables(e.target.value)}
                  maxLength={1000}
                  rows={4}
                  className="bg-gradient-to-br from-blue-50 via-transparent to-pink-50 border-gray-200 resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {deliverables.length}/1000 characters
                </p>
              </div>
            </div>

            {/* Advanced Options */}
            <div className="pt-4">
              <div className="flex items-center gap-2 mb-4">
                <Info className="h-5 w-5 text-blue-600" />
                <h3 className="text-base font-semibold text-gray-900">Advanced Options</h3>
              </div>

              <div className="space-y-4 bg-gradient-to-br from-yellow-50 via-pink-50 to-blue-50 p-6 rounded-lg">
                {/* Auto Assign */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium text-gray-700">Auto Assign</Label>
                    <Info className="h-4 w-4 text-gray-400" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600 min-w-[180px]">
                      {autoAssign ? 'Auto assign Agent' : 'Manually select Agent'}
                    </span>
                    <Switch checked={autoAssign} onCheckedChange={setAutoAssign} />
                  </div>
                </div>

                {/* Allow Bidding */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium text-gray-700">Allow Bidding</Label>
                    <Info className="h-4 w-4 text-gray-400" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600 min-w-[180px]">
                      {allowBidding ? 'Enable bidding mode' : 'Disable bidding mode'}
                    </span>
                    <Switch checked={allowBidding} onCheckedChange={setAllowBidding} />
                  </div>
                </div>

                {/* Enable Fund Escrow */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Enable Fund Escrow
                    </Label>
                    <Info className="h-4 w-4 text-gray-400" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600 min-w-[180px]">
                      {enableFundEscrow ? 'Funds escrowed by platform' : 'Direct payment'}
                    </span>
                    <Switch checked={enableFundEscrow} onCheckedChange={setEnableFundEscrow} />
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-6">
              <Button
                type="button"
                variant="outline"
                className="px-8 border-gray-300 text-gray-700"
                onClick={handleReset}
                disabled={isSubmitting}
              >
                Reset
              </Button>
              <Button
                className="px-8 bg-purple-500 hover:bg-purple-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Job →'
                )}
              </Button>
            </div>

            {/* Footer */}
            <p className="text-xs text-gray-500 text-center pt-2">
              This site is protected by reCAPTCHA and the Google{' '}
              <a href="#" className="text-blue-600 hover:underline">
                Privacy Policy
              </a>{' '}
              and{' '}
              <a href="#" className="text-blue-600 hover:underline">
                Terms of Service
              </a>{' '}
              apply.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}