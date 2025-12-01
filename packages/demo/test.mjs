// 简单验证脚本：检查 @aladdin/ui 包是否成功安装
import { existsSync } from 'fs';
import { join } from 'path';

const packagePath = join(process.cwd(), 'node_modules', '@aladdin', 'ui');

if (existsSync(packagePath)) {
  console.log('✅ @aladdin/ui 包安装成功！');
  console.log('📦 路径:', packagePath);
  process.exit(0);
} else {
  console.error('❌ @aladdin/ui 包未找到');
  process.exit(1);
}

