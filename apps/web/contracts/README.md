# Job 创建与资金托管集成说明

## 合约地址配置

在 `utils/ethers.ts` 中配置以下地址：

```typescript
export const CONTRACT_ADDRESSES = {
  USDT: "0xaA8E23Fb1079EA71e0a56F48a2aA51851D8433D0", // USDT 代币地址
  AgentMarket: "0x223a8CB1982C9e8a22755B11b457FD7eAF718301" // Agent Market 合约地址
};
```

**⚠️ 注意**: 这些是示例地址，部署合约后需要替换为实际地址。

---

## 核心功能

### 1. 授权 USDT (`approveToken`)

在创建 Job 之前，必须先授权合约使用您的 USDT。

```typescript
import { approveToken } from '@/utils/ethers';

const amount = "100"; // USDT 数量
const result = await approveToken(amount);

if (result.success) {
  console.log('✅ 授权成功，交易哈希:', result.txHash);
} else {
  console.error('❌ 授权失败:', result.error);
}
```

**说明**:
- `amount`: 授权金额，单位 USDT（字符串或数字）
- 返回: `{ success: boolean, txHash?: string, error?: string }`

---

### 2. 创建 Job 并托管资金 (`createJob`)

创建 Job 时，USDT 会自动托管到智能合约中。

```typescript
import { createJob } from '@/utils/ethers';

const agentAddresses = ["0x123...", "0x456..."]; // Agent 地址数组
const duration = 7; // 任务期限（天数）
const payment = "100"; // 支付金额 (USDT)

const result = await createJob(agentAddresses, duration, payment);

if (result.success) {
  console.log('✅ Job 创建成功，交易哈希:', result.txHash);
  console.log('💰 资金已托管到合约');
} else {
  console.error('❌ 创建失败:', result.error);
}
```

**参数说明**:
- `agentAddresses`: Agent 钱包地址数组
- `duration`: 任务持续时间（天数）
- `payment`: 支付金额（USDT）

**资金流程**:
1. 用户授权合约使用 USDT
2. 调用 `createJob` 时，合约自动从用户钱包转移 USDT
3. USDT 被托管在智能合约中
4. 任务完成后，合约自动释放资金给 Agent

---

## 完整流程示例

```typescript
import { approveToken, createJob } from '@/utils/ethers';

async function handleCreateJob() {
  try {
    const payment = "100";
    const agentAddresses = ["0xAgentAddress1"];
    const duration = 7; // 7天

    // 步骤 1: 授权 USDT
    console.log('🔄 正在授权 USDT...');
    const approveResult = await approveToken(payment);

    if (!approveResult.success) {
      throw new Error('USDT 授权失败：' + approveResult.error);
    }

    console.log('✅ 授权成功！交易哈希:', approveResult.txHash);

    // 步骤 2: 创建 Job 并托管资金
    console.log('🔄 正在创建 Job...');
    const createResult = await createJob(agentAddresses, duration, payment);

    if (!createResult.success) {
      throw new Error('创建 Job 失败：' + createResult.error);
    }

    console.log('✅ Job 创建成功！交易哈希:', createResult.txHash);
    console.log('💰 资金已安全托管到合约');

    // 步骤 3: 显示成功消息
    alert('Job 创建成功！资金已托管。');

  } catch (error) {
    console.error('❌ 操作失败:', error);
    alert('操作失败: ' + error.message);
  }
}
```

---

## React 组件中使用示例

```typescript
'use client';

import { useState } from 'react';
import { approveToken, createJob } from '@/utils/ethers';
import { Button } from '@/components/ui/button';

export function CreateJobButton() {
  const [loading, setLoading] = useState(false);

  const handleCreateJob = async () => {
    setLoading(true);

    try {
      // 1. 授权
      const approveRes = await approveToken("100");
      if (!approveRes.success) {
        throw new Error(approveRes.error);
      }

      // 2. 创建 Job
      const createRes = await createJob(
        ["0xAgentAddress"],
        7,
        "100"
      );

      if (createRes.success) {
        alert('✅ Job 创建成功！');
      }
    } catch (err) {
      alert('❌ ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={handleCreateJob} disabled={loading}>
      {loading ? '处理中...' : '创建 Job'}
    </Button>
  );
}
```

---

## 合约事件

创建 Job 时会触发以下事件：

- `EmploymentCreated`: Job 创建成功，包含 employmentId、user、agents、payment 等信息
- `Transfer` (USDT): USDT 从用户钱包转移到合约地址

---

## 注意事项

### 🔐 安全性
- ✅ 资金由智能合约托管，防止任何一方单方面操作
- ✅ 只有满足条件才能释放资金
- ✅ 透明且不可篡改

### 💰 USDT 精度
- USDT 使用 **6 位小数**
- 代码已自动处理转换，您只需输入正常金额（如 "100"）

### ⛽ Gas 费用
- 所有交易需要支付 Gas（ETH 或对应链的原生代币）
- 确保钱包有足够的 Gas

### 🦊 MetaMask
- 用户必须安装 MetaMask
- 必须连接到正确的网络（与合约部署的网络一致）

### 📝 返回格式
所有函数返回统一格式：
```typescript
{
  success: boolean;
  txHash?: string;  // 成功时返回
  error?: string;   // 失败时返回
}
```

---

## 常见问题

**Q: 为什么需要两步操作（授权 + 创建）？**
A: 这是 ERC20 代币的标准流程。授权允许合约代表您转移 USDT，创建 Job 时合约才实际转移资金。

**Q: 资金什么时候释放？**
A: 根据合约逻辑，通常在任务完成并验证后自动释放。

**Q: 可以取消 Job 吗？**
A: 需要查看合约是否提供取消功能，通常有时间限制和条件。
