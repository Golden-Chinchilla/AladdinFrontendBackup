import { ethers } from 'ethers';
import { attachAgentToUser } from './api';

// 扩展Window接口以包含ethereum
declare global {
    interface Window {
        ethereum?: any;
    }
}

// 合约地址
export const CONTRACT_ADDRESS = '0x3d56AF9ea1bB1D591DcAD8be459A31635fD4340d';

// 合约ABI - 尝试不同的函数签名
export const CONTRACT_ABI = [{"inputs":[{"internalType":"address","name":"_usdtAddress","type":"address"}],"stateMutability":"nonpayable","type":"constructor"},{"inputs":[],"name":"AgentNotRegistered","type":"error"},{"inputs":[],"name":"AlreadyCompleted","type":"error"},{"inputs":[],"name":"AlreadyRegistered","type":"error"},{"inputs":[],"name":"DuplicateAgent","type":"error"},{"inputs":[],"name":"EmptySkills","type":"error"},{"inputs":[],"name":"InsufficientBalance","type":"error"},{"inputs":[],"name":"InvalidAgentsLength","type":"error"},{"inputs":[],"name":"InvalidDuration","type":"error"},{"inputs":[],"name":"InvalidPayment","type":"error"},{"inputs":[],"name":"InvalidRecipient","type":"error"},{"inputs":[],"name":"NoAgentsSpecified","type":"error"},{"inputs":[],"name":"NoPermission","type":"error"},{"inputs":[],"name":"NoValidRates","type":"error"},{"inputs":[],"name":"NotActive","type":"error"},{"inputs":[{"internalType":"address","name":"owner","type":"address"}],"name":"OwnableInvalidOwner","type":"error"},{"inputs":[{"internalType":"address","name":"account","type":"address"}],"name":"OwnableUnauthorizedAccount","type":"error"},{"inputs":[],"name":"PaymentTooLow","type":"error"},{"inputs":[],"name":"ReentrancyGuardReentrantCall","type":"error"},{"inputs":[{"internalType":"address","name":"token","type":"address"}],"name":"SafeERC20FailedOperation","type":"error"},{"inputs":[],"name":"TransferFailed","type":"error"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"uint256","name":"agentId","type":"uint256"},{"indexed":true,"internalType":"address","name":"owner","type":"address"},{"indexed":false,"internalType":"string[]","name":"skills","type":"string[]"},{"indexed":false,"internalType":"uint256","name":"ratePerDay","type":"uint256"}],"name":"AgentRegistered","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"user","type":"address"},{"indexed":false,"internalType":"uint256","name":"amount","type":"uint256"}],"name":"Deposited","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"uint256","name":"employmentId","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"payment","type":"uint256"}],"name":"EmploymentCompleted","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"uint256","name":"employmentId","type":"uint256"},{"indexed":true,"internalType":"address","name":"user","type":"address"},{"indexed":false,"internalType":"uint256[]","name":"agents","type":"uint256[]"},{"indexed":false,"internalType":"uint256","name":"payment","type":"uint256"}],"name":"EmploymentCreated","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"previousOwner","type":"address"},{"indexed":true,"internalType":"address","name":"newOwner","type":"address"}],"name":"OwnershipTransferred","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"uint256","name":"employmentId","type":"uint256"},{"indexed":false,"internalType":"address[]","name":"agents","type":"address[]"},{"indexed":false,"internalType":"uint256[]","name":"amounts","type":"uint256[]"}],"name":"PaymentReleased","type":"event"},{"inputs":[],"name":"FEE_PRECISION","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"MAX_AGENTS","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"agentCounter","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"","type":"uint256"}],"name":"agents","outputs":[{"internalType":"uint256","name":"id","type":"uint256"},{"internalType":"address","name":"owner","type":"address"},{"internalType":"uint256","name":"ratePerDay","type":"uint256"},{"internalType":"uint256","name":"reputation","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"_empId","type":"uint256"}],"name":"completeEngagement","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"uint256","name":"_empId","type":"uint256"},{"internalType":"address","name":"recipient","type":"address"}],"name":"completeEngagementAndPay","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"payer","type":"address"},{"internalType":"uint256[]","name":"agentIds","type":"uint256[]"},{"internalType":"uint256","name":"duration","type":"uint256"},{"internalType":"uint256","name":"payment","type":"uint256"}],"name":"createEmployment","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"deposit","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"uint256","name":"","type":"uint256"}],"name":"employmentBalances","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"employmentCounter","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"","type":"uint256"}],"name":"employments","outputs":[{"internalType":"address","name":"user","type":"address"},{"internalType":"uint256","name":"startTime","type":"uint256"},{"internalType":"uint256","name":"duration","type":"uint256"},{"internalType":"uint256","name":"payment","type":"uint256"},{"internalType":"bool","name":"isActive","type":"bool"},{"internalType":"bool","name":"isCompleted","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"feePercentage","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"agentId","type":"uint256"}],"name":"getAgent","outputs":[{"components":[{"internalType":"uint256","name":"id","type":"uint256"},{"internalType":"address","name":"owner","type":"address"},{"internalType":"uint256","name":"ratePerDay","type":"uint256"},{"internalType":"string[]","name":"skills","type":"string[]"},{"internalType":"uint256","name":"reputation","type":"uint256"}],"internalType":"struct AgentMarket.Agent","name":"","type":"tuple"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"ownerAddr","type":"address"}],"name":"getOwnerAgents","outputs":[{"internalType":"uint256[]","name":"","type":"uint256[]"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"owner","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"","type":"address"},{"internalType":"uint256","name":"","type":"uint256"}],"name":"ownerAgents","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"string[]","name":"_skills","type":"string[]"},{"internalType":"uint256","name":"ratePerDay","type":"uint256"}],"name":"registerAgent","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[],"name":"renounceOwnership","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"newOwner","type":"address"}],"name":"transferOwnership","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[],"name":"usdtToken","outputs":[{"internalType":"contract IERC20","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"userBalances","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"}];

export interface ContractEmploymentParams {
    agentId: number;
    price: string; // 价格字符串，单位为USDT，如 "0.1"
    tags: string[];
}

// 注册Agent到合约并监听事件
export async function registerAgentToContract(
    tags: string[],
    ratePerDay: string, // 每日费率，单位为USDT
    signer: ethers.Signer,
    onAgentRegistered?: (agentId: number) => Promise<void>
): Promise<{ tx: ethers.ContractTransactionResponse; hash_id: number } | null> {
    
    try {
        // 使用BrowserProvider创建合约实例
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

        // 将价格转换为USDT的最小单位 (6位小数)
        const rateInUSDT = ethers.parseUnits(ratePerDay, 6);

        console.log('Registering agent with skills:', tags, 'rate:', rateInUSDT.toString());

        if (!contract.registerAgent) {
            throw new Error('registerAgent function not found in contract');
        }

        // 尝试注册Agent
        try {
            console.log('Tags array before registration:', tags);
            console.log('Rate in USDT:', rateInUSDT.toString());
            let hash_id = 0
            // 设置事件监听器（在发送交易之前）
            const handleAgentRegistered = (id: ethers.BigNumberish, owner: string, skills: string[], rate: ethers.BigNumberish) => {
                console.log("Agent 注册事件:", { id, owner, skills, rate });
                hash_id = Number(id);
                console.log('Agent registered event hash_id:', hash_id);
                // 如果有回调函数，调用它
                if (onAgentRegistered) {
                    onAgentRegistered(hash_id).catch(error => {
                        console.error('Error calling onAgentRegistered callback:', error);
                    });
                }
            };
            
            // 监听事件
            contract.on("AgentRegistered", handleAgentRegistered);
            
            const tx = await contract.registerAgent(tags, rateInUSDT);
            console.log('Agent registration transaction sent:', tx);
            
            // 等待交易确认
            const receipt = await tx.wait();
            console.log('Agent registration confirmed:', tx.hash);
            
            // // 从事件中获取agentId
            // let agentId = 0;
            // if (receipt) {
            //     const agentRegisteredEvent = receipt.logs.find((log: any) => {
            //         try {
            //             const parsed = contract.interface.parseLog(log);
            //             return parsed?.name === 'AgentRegistered';
            //         } catch {
            //             return false;
            //         }
            //     });
            //     console.log('Agent registered event:', agentRegisteredEvent);
            //     if (agentRegisteredEvent) {
            //         const parsed = contract.interface.parseLog(agentRegisteredEvent);
            //         console.log('Parsed agent registered event:', parsed?.args[0].toNumber());
            //         agentId = parsed?.args[0].toNumber() || 0;
            //         console.log('Registered agent ID:', agentId);
            //     }
            // }
            
            // 延迟移除事件监听器，确保事件被处理
            setTimeout(() => {
                contract.off("AgentRegistered", handleAgentRegistered);
                console.log('Event listener removed');
            }, 5000); // 5秒后移除监听器
            
            return { tx, hash_id };
        } catch (registerError: any) {
            // 检查是否是"Already registered"错误
            if (registerError.message && registerError.message.includes('Already registered')) {
                console.log('Agent already registered, skipping registration');
                return null; // 返回null表示已注册，无需等待交易确认
            }
            // 如果是其他错误，重新抛出
            throw registerError;
        }
    } catch (error) {
        console.error('Agent registration failed:', error);
        throw new Error(`Agent registration failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function callEmploymentContract(
    agentId: number,
    price: string,
    tags: string[],
    signer: ethers.Signer
): Promise<ethers.ContractTransactionResponse> {
    try {
        // 使用BrowserProvider创建合约实例
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

        // 将价格转换为USDT的最小单位 (6位小数)
        const priceInUSDT = ethers.parseUnits(price, 6);

        // 生成一个基于agentId的地址（这里使用一个简单的映射）
        // 实际应用中，这个地址应该从后端API获取
        const agentAddress = ethers.getAddress(`0x${agentId.toString().padStart(40, '0')}`);

        console.log('Agent ID:', agentId);
        console.log('Generated Agent Address:', agentAddress);

        // 第一步：检查Agent是否已注册
        let isAgentRegistered = false;
        try {
            if (contract.getAgent) {
                const registeredAgents = await contract.getAgent(agentAddress);
                console.log('Registered agents:', registeredAgents);
                
                // 检查当前agentAddress是否在已注册的agent列表中
                if (Array.isArray(registeredAgents)) {
                    isAgentRegistered = registeredAgents.includes(agentAddress);
                } else if (registeredAgents && registeredAgents.agentAddress) {
                    // 如果返回的是单个agent对象，检查地址是否匹配
                    isAgentRegistered = registeredAgents.agentAddress.toLowerCase() === agentAddress.toLowerCase();
                }
                
                console.log('Agent registration status:', isAgentRegistered);
            } else {
                throw new Error('getAgent function not available');
            }
        } catch (checkError) {
            console.log('Could not check agent registration, assuming not registered');
            isAgentRegistered = false;
        }

        // 第二步：如果Agent未注册，则注册Agent
        if (!isAgentRegistered) {
            console.log('Agent not registered, attempting to register...');
            
            if (contract.registerAgent) {
                const skills = tags || ['test'];
                const ratePerDay = priceInUSDT; // 使用价格作为每日费率

                console.log('Registering agent with skills:', skills, 'rate:', ratePerDay.toString());
                const registerTx = await contract.registerAgent(skills, ratePerDay);
                console.log('Agent registration transaction sent:', registerTx.hash);

                // 等待注册交易确认
                await registerTx.wait();
                console.log('Agent registration confirmed:', registerTx.hash);
            }
        }

        // 第三步：创建雇佣关系
        const agentAddresses = [agentAddress];
        const duration = 1; // 1天

        if (!contract.createEmployment) {
            throw new Error('createEmployment function not found in contract');
        }

        console.log('Creating employment with:', {
            agentAddresses,
            duration,
            payment: priceInUSDT.toString()
        });

        const tx = await contract.createEmployment(agentAddresses, duration, priceInUSDT);

        return tx;


    } catch (error) {
        console.error('Contract call failed:', error);
        throw new Error(`Contract call failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

// 检查钱包连接状态
export async function checkWalletConnection(): Promise<boolean> {
    try {
        if (typeof window !== 'undefined' && window.ethereum) {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const accounts = await provider.listAccounts();
            return accounts.length > 0;
        }
        return false;
    } catch (error) {
        console.error('Wallet connection check failed:', error);
        return false;
    }
}

// 测试合约基本功能
export async function testContractBasic(signer: ethers.Signer): Promise<void> {
    try {
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        console.log('=== Contract Basic Test ===');
        console.log('Contract Address:', CONTRACT_ADDRESS);
        
        // 测试合约是否存在
        const provider = signer.provider;
        if (provider) {
            const code = await provider.getCode(CONTRACT_ADDRESS);
            console.log('Contract Code Exists:', code !== '0x');
            console.log('Contract Code Length:', code.length);
        }
        
        // 测试基本view函数
        try {
            if (contract.agentCounter) {
                const agentCounter = await contract.agentCounter();
                console.log('Agent Counter:', agentCounter.toString());
            }
        } catch (error) {
            console.log('Agent Counter Error:', error);
        }
        
        try {
            if (contract.employmentCounter) {
                const employmentCounter = await contract.employmentCounter();
                console.log('Employment Counter:', employmentCounter.toString());
            }
        } catch (error) {
            console.log('Employment Counter Error:', error);
        }
        
        try {
            if (contract.owner) {
                const owner = await contract.owner();
                console.log('Contract Owner:', owner);
            }
        } catch (error) {
            console.log('Owner Error:', error);
        }
        
        try {
            if (contract.usdtToken) {
                const usdtAddress = await contract.usdtToken();
                console.log('USDT Token Address:', usdtAddress);
            }
        } catch (error) {
            console.log('USDT Token Address Error:', error);
        }
        
        console.log('=== End Contract Test ===');
    } catch (error) {
        console.error('Contract basic test failed:', error);
    }
}

// 检查USDT代币状态
export async function checkUSDTStatus(signer: ethers.Signer): Promise<void> {
    try {
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        const payer = await signer.getAddress();

        console.log('=== USDT Status Check ===');
        console.log('Payer:', payer);

        // 获取USDT代币地址
        if (contract.usdtToken) {
            const usdtAddress = await contract.usdtToken();
            console.log('USDT Token Address:', usdtAddress);

            // 创建USDT代币合约实例
            const usdtABI = [
                "function balanceOf(address owner) view returns (uint256)",
                "function allowance(address owner, address spender) view returns (uint256)",
                "function approve(address spender, uint256 amount) returns (bool)",
                "function decimals() view returns (uint8)",
                "function symbol() view returns (string)"
            ];

            const usdtContract = new ethers.Contract(usdtAddress, usdtABI, signer);

            // 检查USDT余额
            try {
                if (usdtContract.balanceOf && usdtContract.decimals && usdtContract.symbol) {
                    const balance = await usdtContract.balanceOf(payer);
                    const decimals = await usdtContract.decimals();
                    const symbol = await usdtContract.symbol();
                    console.log(`${symbol} Balance:`, ethers.formatUnits(balance, decimals));
                }
            } catch (error) {
                console.log('Could not get USDT balance:', error);
            }

            // 检查授权额度
            try {
                if (usdtContract.allowance && usdtContract.decimals) {
                    const allowance = await usdtContract.allowance(payer, CONTRACT_ADDRESS);
                    const decimals = await usdtContract.decimals();
                    console.log('Allowance:', ethers.formatUnits(allowance, decimals));
                }
            } catch (error) {
                console.log('Could not get allowance:', error);
            }
        }

        console.log('=== End USDT Check ===');
    } catch (error) {
        console.error('USDT status check failed:', error);
    }
}

// 授权USDT代币
export async function approveUSDT(amount: string, signer: ethers.Signer): Promise<ethers.ContractTransactionResponse> {
    try {
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        if (!contract.usdtToken) {
            throw new Error('USDT token address not found in contract');
        }

        const usdtAddress = await contract.usdtToken();
        console.log('USDT Token Address:', usdtAddress);

        // 创建USDT代币合约实例
        const usdtABI = [
            "function approve(address spender, uint256 amount) returns (bool)",
            "function decimals() view returns (uint8)"
        ];

        const usdtContract = new ethers.Contract(usdtAddress, usdtABI, signer);
        
        if (!usdtContract.decimals) {
            throw new Error('USDT contract decimals function not found');
        }
        
        const decimals = await usdtContract.decimals();
        const amountInUSDT = ethers.parseUnits(amount, decimals);

        console.log('Approving USDT:', {
            amount: amountInUSDT.toString(),
            amountFormatted: amount,
            spender: CONTRACT_ADDRESS,
            decimals
        });

        if (!usdtContract.approve) {
            throw new Error('USDT contract approve function not found');
        }

        const tx = await usdtContract.approve(CONTRACT_ADDRESS, amountInUSDT, {
            gasLimit: 100000
        });

        console.log('USDT approval transaction sent:', tx.hash);
        return tx;
    } catch (error) {
        console.error('USDT approval failed:', error);
        throw new Error(`USDT approval failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

// 调试存款功能
export async function debugDeposit(amount: string, signer: ethers.Signer): Promise<void> {
    try {
        console.log('=== Debug Deposit ===');
        console.log('Amount:', amount);
        
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        const payer = await signer.getAddress();
        const amountInUSDT = ethers.parseUnits(amount, 6);
        
        console.log('Payer:', payer);
        console.log('Amount in USDT:', amountInUSDT.toString());
        
        // 1. 检查合约是否存在
        const provider = signer.provider;
        if (provider) {
            const code = await provider.getCode(CONTRACT_ADDRESS);
            console.log('Contract exists:', code !== '0x');
            if (code === '0x') {
                console.error('Contract does not exist at address:', CONTRACT_ADDRESS);
                return;
            }
        }
        
        // 2. 检查deposit函数是否存在
        if (!contract.deposit) {
            console.error('deposit function not found in contract');
            return;
        }
        
        // 3. 检查USDT代币状态
        if (contract.usdtToken) {
            try {
                const usdtAddress = await contract.usdtToken();
                console.log('USDT Token Address:', usdtAddress);
                
                // 检查USDT余额
                const usdtABI = [
                    "function balanceOf(address owner) view returns (uint256)",
                    "function allowance(address owner, address spender) view returns (uint256)",
                    "function decimals() view returns (uint8)",
                    "function symbol() view returns (string)"
                ];
                
                const usdtContract = new ethers.Contract(usdtAddress, usdtABI, signer);
                
                if (usdtContract.balanceOf && usdtContract.decimals && usdtContract.symbol) {
                    const balance = await usdtContract.balanceOf(payer);
                    const decimals = await usdtContract.decimals();
                    const symbol = await usdtContract.symbol();
                    console.log(`${symbol} Balance:`, ethers.formatUnits(balance, decimals));
                    
                    if (balance < amountInUSDT) {
                        console.error(`Insufficient USDT balance. Required: ${ethers.formatUnits(amountInUSDT, decimals)}, Available: ${ethers.formatUnits(balance, decimals)}`);
                        return;
                    }
                }
                
                // 检查授权额度
                if (usdtContract.allowance && usdtContract.decimals) {
                    const allowance = await usdtContract.allowance(payer, CONTRACT_ADDRESS);
                    const decimals = await usdtContract.decimals();
                    console.log('Current Allowance:', ethers.formatUnits(allowance, decimals));
                    
                    if (allowance < amountInUSDT) {
                        console.warn(`Insufficient allowance. Required: ${ethers.formatUnits(amountInUSDT, decimals)}, Available: ${ethers.formatUnits(allowance, decimals)}`);
                        console.log('Will automatically approve USDT spending before deposit');
                        // 不再返回，而是继续执行，因为depositToContract会自动处理授权
                    } else {
                        console.log('✓ Sufficient allowance already exists');
                    }
                }
            } catch (usdtError) {
                console.error('USDT check failed:', usdtError);
            }
        }
        
        // 4. 尝试估算gas
        try {
            const gasEstimate = await contract.deposit.estimateGas(amountInUSDT);
            console.log('Gas estimate:', gasEstimate.toString());
        } catch (gasError) {
            console.error('Gas estimation failed:', gasError);
        }
        
        console.log('=== End Debug Deposit ===');
    } catch (error) {
        console.error('Debug deposit failed:', error);
    }
}

// 存款到合约
export async function depositToContract(amount: string, signer: ethers.Signer): Promise<ethers.ContractTransactionResponse> {
    try {
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        const payer = await signer.getAddress();
        const amountInUSDT = ethers.parseUnits(amount, 6);

        console.log('Depositing to contract:', {
            amount: amountInUSDT.toString(),
            amountFormatted: amount,
            payer
        });

        // 先运行存款调试
        await debugDeposit(amount, signer);

        // 步骤1: 先授权USDT代币
        console.log('步骤1: 授权USDT代币...');
        try {
            const approveTx = await approveUSDT(amount, signer);
            console.log('USDT授权交易已发送:', approveTx.hash);
            
            // 等待授权交易确认
            await approveTx.wait();
            console.log('USDT授权交易已确认:', approveTx.hash);
        } catch (approveError) {
            console.error('USDT授权失败:', approveError);
            throw new Error(`USDT授权失败: ${approveError instanceof Error ? approveError.message : 'Unknown error'}`);
        }

        // 步骤2: 调用deposit函数
        console.log('步骤2: 调用deposit函数...');
        if (!contract.deposit) {
            throw new Error('deposit function not found in contract');
        }

        const tx = await contract.deposit(amountInUSDT);

        console.log('Deposit transaction sent:', tx.hash);
        return tx;
    } catch (error) {
        console.error('Deposit failed:', error);
        throw new Error(`Deposit failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

// 检查用户余额并自动存款
export async function ensureSufficientBalance(requiredAmount: string, signer: ethers.Signer): Promise<void> {
    try {
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        const payer = await signer.getAddress();
        const requiredInUSDT = ethers.parseUnits(requiredAmount, 6);

        if (contract.userBalances) {
            const balance = await contract.userBalances(payer);
            console.log('Current balance:', balance.toString());
            console.log('Required amount:', requiredInUSDT.toString());

            if (balance < requiredInUSDT) {
                const shortfall = requiredInUSDT - balance;
                const depositAmount = ethers.formatUnits(shortfall, 6);
                
                console.log(`Insufficient balance. Need to deposit: ${depositAmount} USDT`);
                
                // 这里可以提示用户存款，或者自动存款
                throw new Error(`Insufficient balance. Please deposit ${depositAmount} USDT to the contract first.`);
            }
        }
    } catch (error) {
        console.error('Balance check failed:', error);
        throw error;
    }
}

// 直接调用createEmployment方法
export async function createEmploymentDirect(
    hash_id: string,
    price: string, // 价格，单位为USDT
    signer: ethers.Signer,
    agentId?: number,
    requesterId?: number
): Promise<ethers.ContractTransactionResponse> {
    try {
        // 使用BrowserProvider创建合约实例
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

        // 将价格转换为USDT的最小单位 (6位小数)
        const paymentInUSDT = ethers.parseUnits(price, 6);

        // 获取调用者地址（payer）
        const payer = await signer.getAddress();

        // agentIds为当前调用的agent的hash_id
        const agentIds = [parseInt(hash_id)];

        // duration默认传3
        const duration = 1;

        console.log('Creating employment with:', {
            payer,
            agentIds,
            duration,
            payment: paymentInUSDT.toString(),
            hash_id
        });

        if (!contract.createEmployment) {
            throw new Error('createEmployment function not found in contract');
        }

        // 先检查agent是否已注册
        try {
            if (contract.getAgent) {
                const agentInfo = await contract.getAgent(parseInt(hash_id));
                console.log('Agent info:', agentInfo);
            }
        } catch (agentError) {
            console.warn('Could not get agent info:', agentError);
        }

        // 检查用户余额
        await ensureSufficientBalance(price, signer);

        // 尝试调用合约，添加gas限制和错误处理
        try {
        const tx = await contract.createEmployment(payer, agentIds, duration, paymentInUSDT, {
            gasLimit: 500000 // 设置gas限制
        });
        console.log('Employment creation transaction sent:', tx.hash);
        
        // 等待交易确认
        await tx.wait();
        console.log('Employment creation confirmed:', tx.hash);
        console.log(agentId, 'agentId')
        console.log(requesterId, 'requesterId')
        // 如果提供了agentId和requesterId，调用后端API
        if (agentId && requesterId) {
            try {
                console.log('Calling backend API /agents/attach-agent-to-user');
                const result = await attachAgentToUser(agentId, requesterId);
                
                console.log('Backend API success:', result);
            } catch (apiError) {
                console.error('Backend API call failed:', apiError);
                // 不抛出错误，因为合约交易已经成功
            }
        }
        
        return tx;
        } catch (contractError: any) {
            console.error('Contract call failed:', contractError);
            
            // 尝试解析错误信息
            if (contractError.data) {
                console.error('Error data:', contractError.data);
            }
            
            // 检查是否是特定的合约错误
            if (contractError.message) {
                if (contractError.message.includes('Agent not registered')) {
                    throw new Error('Agent not registered. Please register the agent first.');
                } else if (contractError.message.includes('Insufficient balance')) {
                    throw new Error('Insufficient balance. Please ensure you have enough USDT.');
                } else if (contractError.message.includes('Invalid payment')) {
                    throw new Error('Invalid payment amount.');
                } else if (contractError.message.includes('execution reverted')) {
                    throw new Error('Contract execution failed. Please check if the agent is registered and you have sufficient balance.');
                }
            }
            
            throw contractError;
        }
    } catch (error) {
        console.error('Employment creation failed:', error);
        throw new Error(`Employment creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

// 获取签名者
export async function getSigner(): Promise<ethers.Signer> {
    if (typeof window === 'undefined' || !window.ethereum) {
        throw new Error('MetaMask not found');
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    return await provider.getSigner();
}

// 调试函数：检查createEmployment调用前的状态
export async function debugCreateEmployment(hash_id: string, price: string, signer: ethers.Signer): Promise<void> {
    try {
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        const payer = await signer.getAddress();
        const agentIds = [parseInt(hash_id)];
        const duration = 1;
        const paymentInUSDT = ethers.parseUnits(price, 6);

        console.log('=== Debug CreateEmployment ===');
        console.log('Contract address:', CONTRACT_ADDRESS);
        console.log('Payer:', payer);
        console.log('Agent IDs:', agentIds);
        console.log('Duration:', duration);
        console.log('Payment (USDT):', paymentInUSDT.toString());
        console.log('Hash ID:', hash_id);

        // 检查agent是否存在
        try {
            if (contract.getAgent) {
                const agentInfo = await contract.getAgent(parseInt(hash_id));
                console.log('Agent exists:', agentInfo);
            }
        } catch (error) {
            console.log('Agent does not exist or error:', error);
        }

        // 检查用户余额
        try {
            if (contract.userBalances) {
                const balance = await contract.userBalances(payer);
                console.log('User balance:', balance.toString());
            }
        } catch (error) {
            console.log('Could not get user balance:', error);
        }

        // 检查合约状态
        try {
            if (contract.agentCounter) {
                const agentCounter = await contract.agentCounter();
                console.log('Agent counter:', agentCounter.toString());
            }
        } catch (error) {
            console.log('Could not get agent counter:', error);
        }

        console.log('=== End Debug ===');
    } catch (error) {
        console.error('Debug failed:', error);
    }
}

// 调试函数：检查合约是否存在
export async function debugContract(): Promise<void> {
    try {
        if (typeof window === 'undefined' || !window.ethereum) {
            console.error('MetaMask not found');
            return;
        }

        const provider = new ethers.BrowserProvider(window.ethereum);

        // 检查合约代码是否存在
        const code = await provider.getCode(CONTRACT_ADDRESS);
        console.log('Contract code exists:', code !== '0x');

        if (code === '0x') {
            console.error('Contract does not exist at address:', CONTRACT_ADDRESS);
            return;
        }

        // 尝试获取合约的字节码长度
        console.log('Contract bytecode length:', code.length);

        // 检查合约是否有ETH余额
        const balance = await provider.getBalance(CONTRACT_ADDRESS);
        console.log('Contract ETH balance:', ethers.formatEther(balance));

        // 尝试调用合约的view函数
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
        try {
            if (contract.employmentCounter) {
                const employmentCounter = await contract.employmentCounter();
                console.log('Employment counter:', employmentCounter.toString());
            } else {
                console.log('employmentCounter function not found');
            }
        } catch (error) {
            console.log('Could not call employmentCounter:', error);
        }

    } catch (error) {
        console.error('Debug contract failed:', error);
    }
}
