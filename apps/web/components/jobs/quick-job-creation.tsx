'use client';
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@aladdin/ui/components/card';
import { Button } from '@aladdin/ui/components/button';
import { Textarea } from '@aladdin/ui/components/textarea';
import { Label } from '@aladdin/ui/components/label';
import { Alert, AlertDescription } from '@aladdin/ui/components/alert';
import { Info, Zap, CheckCircle, AlertCircle, Sparkles, Wallet } from 'lucide-react';
import { Switch } from '@aladdin/ui/components/switch';

interface QuickJobCreationProps {
  onSubmit?: (description: string) => Promise<void>;
  loading?: boolean;
}

export function QuickJobCreation({ onSubmit, loading }: QuickJobCreationProps = {}) {
  const [jobDescription, setJobDescription] = useState('');
  const maxLength = 3000;

  return (
    <div className="w-full max-w-5xl mx-auto pt-2">
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-0 shadow-lg">
        <CardHeader className="pb-1">
          <CardTitle className="flex items-center gap-3 text-2xl font-bold text-gray-800">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            Quick Job Creation
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Warning Alert */}
          <Alert className="bg-yellow-50 border-yellow-200">
            <AlertDescription className="text-yellow-800">
              Please connect your wallet to create a job.
            </AlertDescription>
          </Alert>

          {/* Info Boxes */}
          <div className="space-y-3">
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-3 ">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <span className="font-semibold">Quick Creation:</span> Simply describe your job requirements in the text box below. The system will automatically generate basic configuration and post it.
                </div>
              </div>
              <div className="flex items-start gap-3 mt-2">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  You can update detailed settings like budget range, deadline, and advanced options after job creation.
                </div>
              </div>
              <div className="flex items-start gap-3 mt-2">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  Funds will be escrowed by <span className="font-semibold">Aladdin Protocol</span> smart contract with automatic settlement upon completion.
                </div>
              </div>
            </div>  
          </div>

          {/* Job Description Input */}
          <div className="space-y-2">
            <Label htmlFor="jobDescription" className="text-base font-semibold text-gray-800">
              Job Description <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Textarea
                id="jobDescription"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Describe your job requirements in detail, for example:  Build a Customer Management Dashboard  I need a web-based customer management system with the following features: 1. Customer database with CRUD operations 2. Search and filter functionality 3. Customer interaction history tracking 4. Export data to CSV/Excel 5. Responsive design for mobile and desktop 6. User authentication and role management  Technical Requirements: - Frontend: React.js or Vue.js - Backend: Node.js or Python - Database: MySQL or PostgreSQL - RESTful API design - Modern UI/UX design  Budget: $800-1200 USDT Deadline: 2 weeks Deliverables: Complete source code, documentation, deployment guide  I have experience in web development and need a professional solution for my small business..."
                className="min-h-[280px] resize-none bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                maxLength={maxLength}
              />
              <div className="absolute bottom-3 right-3 text-xs text-gray-500">
                {jobDescription.length}/{maxLength}
              </div>
            </div>
            <p className="text-sm text-gray-600 px-3">
              Include: Job title, detailed requirements, technical specs, budget range, deadline, expected deliverables
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4">
            <Button 
              variant="outline" 
              className="text-gray-700 border-gray-300 hover:bg-gray-50"
              onClick={() => setJobDescription('')}
            >
              Reset
            </Button>
            <Button 
              className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white px-6"
            >
              Create Job
              <Zap className="w-4 h-4 ml-2" />
            </Button>
          </div>

          {/* Tips Section */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <Sparkles className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-yellow-900">Tips:</p>
                <p className="text-sm text-yellow-800">
                  The more detailed your description, the better agents can understand your requirements. After posting, you can access the job management panel to fine-tune settings, review bids, and communicate with agents.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}