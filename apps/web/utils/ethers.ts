import { ethers, parseUnits, BrowserProvider } from 'ethers';
import AgentMarketABI from '@/contracts/AgentMarketABI.json';

// ERC20 Token ABI（USDT等代币）
export const TOKEN_ABI = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function transferFrom(address from, address to, uint256 amount) external returns (bool)",
  "function balanceOf(address account) external view returns (uint256)",
  "function allowance(address owner, address spender) external view returns (uint256)"
];

// Agent Market 合约 ABI
export const AGENT_MARKET_ABI = AgentMarketABI;

// 合约地址（替换为部署后的真实地址，测试网示例）
export const CONTRACT_ADDRESSES = {
  USDT: "0xaA8E23Fb1079EA71e0a56F48a2aA51851D8433D0", // USDT 代币地址
  AgentMarket: "0xd3cd6476737cf28695017608d95ae014f4db5d79" // Agent Market 合约地址
};
// 获取Provider（MetaMask）
export const getProvider = () => {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('请安装MetaMask钱包');
  }
  return new BrowserProvider(window.ethereum);
};

// 获取合约实例
export const getContract = async (abi: any, address: string) => {
  const provider = getProvider();
  const signer = await provider.getSigner();
  return new ethers.Contract(address, abi, signer);
};

// 1. USDT 授权（approve）- 增强版，带详细检查
export const approveToken = async (amount: string | number) => {
  try {
    const provider = getProvider();
    const signer = await provider.getSigner();
    const signerAddress = await signer.getAddress();

    const tokenContract = await getContract(TOKEN_ABI, CONTRACT_ADDRESSES.USDT) as any;
    const marketAddress = CONTRACT_ADDRESSES.AgentMarket;

    // 转换为 wei 单位（USDT是6位小数）
    const amountWei = parseUnits(amount.toString(), 6);

    // 检查 1: 检查 USDT 合约是否已部署
    const tokenCode = await provider.getCode(CONTRACT_ADDRESSES.USDT);
    if (tokenCode === '0x') {
      throw new Error(`USDT 合约地址 ${CONTRACT_ADDRESSES.USDT} 上没有部署合约。请检查网络和合约地址。`);
    }

    // 检查 2: 检查用户的 USDT 余额
    const balance = await tokenContract.balanceOf(signerAddress);
    console.log('用户 USDT 余额:', ethers.formatUnits(balance, 6));
    if (balance < amountWei) {
      throw new Error(`USDT 余额不足。需要 ${ethers.formatUnits(amountWei, 6)} USDT，但只有 ${ethers.formatUnits(balance, 6)} USDT`);
    }

    // 检查 3: 检查 ETH 余额（用于支付 gas）
    const ethBalance = await provider.getBalance(signerAddress);
    console.log('用户 ETH 余额:', ethers.formatEther(ethBalance));
    if (ethBalance < parseUnits('0.001', 18)) {
      throw new Error('ETH 余额不足以支付 gas 费用。请确保钱包中有足够的 ETH。');
    }

    // 检查当前授权额度
    const currentAllowance = await tokenContract.allowance(signerAddress, marketAddress);
    console.log('当前授权额度:', ethers.formatUnits(currentAllowance, 6));

    // 如果已有足够的授权额度，无需重复授权
    if (currentAllowance >= amountWei) {
      console.log('授权额度已足够，无需重复授权');
      return { success: true, txHash: 'already-approved', alreadyApproved: true };
    }

    console.log(`准备授权 ${ethers.formatUnits(amountWei, 6)} USDT 给合约...`);

    // 发送approve交易
    const tx = await tokenContract.approve(marketAddress, amountWei);
    console.log('授权交易已发送，等待确认...', tx.hash);
    await tx.wait(); // 等待交易确认
    console.log('授权交易已确认！');

    return { success: true, txHash: tx.xxxxhash };
  } catch (err: any) {
    console.error('USDT授权失败：', err);

    let errorMessage = err.message || '未知错误';

    if (err.code === 'ACTION_REJECTED') {
      errorMessage = '用户拒绝了授权交易';
    } else if (err.code === 'INSUFFICIENT_FUNDS') {
      errorMessage = 'ETH 余额不足以支付 gas 费用';
    }

    return { success: false, error: errorMessage };
  }
};

// 2. 调用合约 deposit 方法托管资金
export const depositFunds = async (amount: string | number) => {
  const provider = getProvider();
  const signer = await provider.getSigner();
  const signerAddress = await signer.getAddress();

  const marketContract = await getContract(AGENT_MARKET_ABI, CONTRACT_ADDRESSES.AgentMarket) as any;
  const tokenContract = await getContract(TOKEN_ABI, CONTRACT_ADDRESSES.USDT) as any;

  // 转换支付金额为 wei 单位（USDT是6位小数）
  const amountWei = parseUnits(amount.toString(), 6);

  // 检查 1: 检查用户的 USDT 余额
  const balance = await tokenContract.balanceOf(signerAddress);
  console.log('用户 USDT 余额:', ethers.formatUnits(balance, 6));
  if (balance < amountWei) {
    throw new Error(`USDT 余额不足。需要 ${ethers.formatUnits(amountWei, 6)} USDT，但只有 ${ethers.formatUnits(balance, 6)} USDT`);
  }

  // 检查 2: 检查授权额度
  const allowance = await tokenContract.allowance(signerAddress, CONTRACT_ADDRESSES.AgentMarket);
  console.log('已授权额度:', ethers.formatUnits(allowance, 6));
  if (allowance < amountWei) {
    throw new Error(`授权额度不足。需要授权 ${ethers.formatUnits(amountWei, 6)} USDT，但只授权了 ${ethers.formatUnits(allowance, 6)} USDT。请先完成授权。`);
  }

  // 检查 3: 检查 ETH 余额（用于支付 gas）
  const ethBalance = await provider.getBalance(signerAddress);
  console.log('用户 ETH 余额:', ethers.formatEther(ethBalance));
  if (ethBalance < parseUnits('0.001', 18)) { // 至少需要 0.001 ETH
    throw new Error('ETH 余额不足以支付 gas 费用。请确保钱包中有足够的 ETH。');
  }

  // 检查 4: 检查合约地址是否有代码（确保合约已部署）
  const code = await provider.getCode(CONTRACT_ADDRESSES.AgentMarket);
  if (code === '0x') {
    throw new Error(`合约地址 ${CONTRACT_ADDRESSES.AgentMarket} 上没有部署合约。请检查网络和合约地址。`);
  }

  console.log('所有检查通过，准备调用 deposit...');

  // 调用合约 deposit 方法，资金会托管到合约
  try {
    const tx = await marketContract.deposit(amountWei);
    await tx.wait();
    console.log('交易已确认！');
    return { success: true, txHash: tx.hash };

  } catch (error) {
    console.log('error', 'errorerror');

  }
};

// 兼容旧的函数名
export const createJob = depositFunds;

// 兼容旧的函数名
export const createJobs = createJob;