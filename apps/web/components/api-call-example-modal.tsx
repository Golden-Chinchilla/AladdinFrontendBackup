"use client";

import { X } from "lucide-react";

interface ApiCallExampleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ApiCallExampleModal({ isOpen, onClose }: ApiCallExampleModalProps) {
  if (!isOpen) return null;

  const codeExample = `async function getBitcoinPrice() {
  try {
    const response = await fetch('https://api.aladdin.build/api/agents/cryptoAgent/generate', {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        "messages": [
          {
            "role": "user",
            "content": "Current Bitcoin price"
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(\`HTTP error! status: \${response.status}\`);
    }

    const data = await response.json();
    console.log(data.text);
    return data.text; // Please ensure you return the text field - this is what I need to show to users
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
}

getBitcoinPrice();`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div 
        className="absolute inset-0 bg-white/30"
        onClick={onClose}
      />
      
      {/* 模态框内容 */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        <div className="p-8">
          {/* 标题 */}
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Agent API Call Example
          </h2>
          
          {/* 说明文字 */}
          <p className="text-gray-700 mb-6 leading-relaxed">
            Below is an example of how to call your Agent API. You need to ensure that your Agent can receive requests in the following format and return a JSON response containing a text field.
          </p>
          
          {/* 代码示例 */}
          <div className="bg-gray-900 rounded-lg p-6 mb-6 overflow-x-auto">
            <pre className="text-green-400 text-sm leading-relaxed whitespace-pre-wrap">
              <code>{codeExample}</code>
            </pre>
          </div>
          
          {/* 关闭按钮 */}
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
