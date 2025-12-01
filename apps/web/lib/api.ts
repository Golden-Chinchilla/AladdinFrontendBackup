import { request, ResponseDto } from './api/http';

// API响应中的代理数据类型
export interface Agent {
  id: number;
  owner_user_id: number;
  name: string;
  status: string;
  api_endpoint: string;
  briefDescription?: string;
  authorBio?: string;
  hash_id?: string;
  pricing_type: string;
  price: string; // 价格，单位为USDT
  trial_calls: number;
  trial_tokens: number;
  tags?: string[];
  created_at: string;
  users: {
    id: number;
    address: string;
    name: string;
    token: string;
    created_at: string;
  };
  assignments?: Array<{
    id: number;
    job_id: number;
    agent_id: number;
    agent_version_id: number | null;
    agreed_pricing_type: string;
    agreed_unit_price: string;
    currency: string;
    sla_json: any;
    start_at: string | null;
    status: string;
    created_at: string;
  }>;
  trials?: Array<{
    id: number;
    user_id: number;
    agent_id: number;
    job_id: number;
    quota_calls: number;
    quota_tokens: number;
    used_calls: number;
    used_tokens: number;
    expires_at: string;
    status: string;
    created_at: string;
  }>;
}

// API响应结构
export interface AgentsResponse {
  code: number;
  message: string;
  data: {
    data: Agent[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  timestamp: string;
}


// 获取代理列表的API
export const fetchAgents = async (agentClassification?: string): Promise<Agent[]> => {
  try {
    let path = 'agents';
    
    // 如果提供了agentClassification且不是"All Categories"，则添加查询参数
    if (agentClassification && agentClassification !== 'All Categories') {
      path += `?agentClassification=${encodeURIComponent(agentClassification)}`;
    }
    
    const result = await request<AgentsResponse['data']>(path, {
      method: 'GET',
    });
    
    // 根据API响应结构 response.data.data 获取agent列表
    if (result && result.data && Array.isArray(result.data.data)) {
      return result.data.data;
    }
    
    // 如果都不匹配，返回空数组
    return [];
  } catch (error) {
    console.error('Error fetching agents:', error);
    // 如果API调用失败，返回空数组
    return getMockAgents();
  }
};

// 模拟数据数组，用于接口报错时显示
const getMockAgents = (): Agent[] => [
  {
    id: 1,
    owner_user_id: 1,
    name: "Demo AI Assistant",
    status: "live",
    api_endpoint: "https://api.example.com/assistant",
    pricing_type: "per_call",
    price: "0.05",
    trial_calls: 10,
    trial_tokens: 2000,
    tags: ["AI", "Assistant", "Demo"],
    created_at: new Date().toISOString(),
    users: {
      id: 1,
      address: "demo@example.com",
      name: "Demo User",
      token: "",
      created_at: new Date().toISOString()
    },
    assignments: [],
    trials: [],
    briefDescription: "A demo AI assistant for testing purposes."
  },
  {
    id: 2,
    owner_user_id: 2,
    name: "Image Generator",
    status: "live",
    api_endpoint: "https://api.example.com/image-gen",
    pricing_type: "per_token",
    price: "0.02",
    trial_calls: 5,
    trial_tokens: 1000,
    tags: ["AI", "Images", "Generation", "Demo"],
    created_at: new Date().toISOString(),
    users: {
      id: 2,
      address: "demo2@example.com",
      name: "Demo User 2",
      token: "",
      created_at: new Date().toISOString()
    },
    assignments: [],
    trials: [],
    briefDescription: "Generate images using AI technology."
  },
  {
    id: 3,
    owner_user_id: 3,
    name: "Code Helper",
    status: "draft",
    api_endpoint: "https://api.example.com/code-helper",
    pricing_type: "per_call",
    price: "0.10",
    trial_calls: 3,
    trial_tokens: 500,
    tags: ["AI", "Coding", "Development", "Demo"],
    created_at: new Date().toISOString(),
    users: {
      id: 3,
      address: "demo3@example.com",
      name: "Demo User 3",
      token: "",
      created_at: new Date().toISOString()
    },
    assignments: [],
    trials: [],
    briefDescription: "AI-powered coding assistant for developers."
  }
];

// 搜索代理的API
export const searchAgents = async (): Promise<Agent[]> => {
  try {
    const result = await request<AgentsResponse['data']>('agents', {
      method: 'GET',
    });
    
    // 根据API响应结构 response.data.data 获取agent列表
    if (result && result.data && Array.isArray(result.data.data)) {
      return result.data.data;
    }
    
    return [];
  } catch (error) {
    console.error('Error searching agents:', error);
    console.log('Returning mock data for agents search');
    
    // 接口报错时返回模拟数据
    return getMockAgents();
  }
};

// 模拟数据，用于接口报错时显示
const getMockAgent = (id: string): Agent => ({
  id: parseInt(id) || 999,
  owner_user_id: 1,
  name: "Demo Agent",
  status: "live",
  api_endpoint: "https://api.example.com/demo",
  pricing_type: "per_call",
  price: "0.01",
  trial_calls: 5,
  trial_tokens: 1000,
  tags: ["Demo", "AI", "Assistant"],
  created_at: new Date().toISOString(),
  users: {
    id: 1,
    address: "demo@example.com",
    name: "Demo User",
    token: "",
    created_at: new Date().toISOString()
  },
  assignments: [],
  trials: [],
  briefDescription: "This is a demo agent for testing purposes when the API is unavailable."
});

export const fetchAgent = async (id: string): Promise<Agent> => {
  try {
    const result = await request<Agent>(`agents/${id}`, {
      method: 'GET',
    });
    
    // 假设单个agent的响应结构也是 { data: Agent }
    if (result && result.data) {
      return result.data;
    }
    
    throw new Error(`Agent with id "${id}" not found`);
  } catch (error) {
    console.error('Error fetching agent:', error);
    console.log('Returning mock data for agent:', id);
    
    // 接口报错时返回模拟数据
    return getMockAgent(id);
  }
};

// 更新agent详情的接口
export const updateAgent = async (id: number, updateData: Partial<Agent>): Promise<Agent> => {
  try {
    const result = await request<Agent>(`agents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updateData),
    });
    
    // 假设单个agent的响应结构也是 { data: Agent }
    if (result && result.data) {
      return result.data;
    }
    
    throw new Error(`Agent with id "${id}" not found`);
  } catch (error) {
    console.error('Error updating agent:', error);
    throw new Error(`Agent with id "${id}" not found`);
  }
};
export const getAgent = async (id: number): Promise<Agent> => {
  try {
    const result = await request<Agent>(`agents/${id}`, {
      method: 'GET',
    });
    
    // 假设单个agent的响应结构也是 { data: Agent }
    if (result && result.data) {
      return result.data;
    }
    
    throw new Error(`Agent with id "${id}" not found`);
  } catch (error) {
    console.error('Error updating agent:', error);
    throw new Error(`Agent with id "${id}" not found`);
  }
};
// Agent deployment interface
export interface DeployAgentRequest {
  name: string;
  tags: string[];
  autoAcceptJobs: boolean;
  agentClassification: string;
  api_endpoint: string;
  briefDescription: string;
  authorBio: string;
  isFree: boolean;
  price: number; // 价格，单位为USDT
  hash_id?: string;
  owner_user_id: number; // 创建agent的用户ID
}

export interface DeployAgentResponse {
  code: number;
  message: string;
  data?: {
  agentId?: string;
    success?: boolean;
  };
}

// Deploy agent API call
export const deployAgent = async (agentData: DeployAgentRequest): Promise<DeployAgentResponse> => {
  try {
    const result = await request<DeployAgentResponse['data']>('agents', {
      method: 'POST',
      body: JSON.stringify(agentData),
    });
    
    return {
      code: result.code,
      message: result.message,
      data: result.data,
    };
  } catch (error) {
    console.error('Error deploying agent:', error);
    return {
      code: 500,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};

// Attach agent to user interface
export interface AttachAgentRequest {
  agentId: number;
  userId: number;
}

export interface AttachAgentResponse {
  code: number;
  message: string;
  data?: any;
}

// Attach agent to user API call
export const attachAgentToUser = async (agentId: number, userId: number): Promise<AttachAgentResponse> => {
  try {
    const result = await request<AttachAgentResponse['data']>('agents/attach-agent-to-user', {
      method: 'POST',
      body: JSON.stringify({
        agentId: agentId,
        userId: userId
      }),
    });
    
    return {
      code: result.code,
      message: result.message,
      data: result.data,
    };
  } catch (error) {
    console.error('Error attaching agent to user:', error);
    return {
      code: 500,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};