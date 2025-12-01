import { Button } from "@aladdin/ui/components/button";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-bold">验证私有 npm 仓库</h1>
        <Button>测试按钮</Button>
        <p className="text-sm text-gray-500">
          如果按钮正常显示，说明 @aladdin/ui@0.0.1 拉取成功
        </p>
      </div>
    </main>
  );
}

