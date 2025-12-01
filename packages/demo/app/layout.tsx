import type { Metadata } from "next";
import "@aladdin/ui/globals.css";

export const metadata: Metadata = {
  title: "Aladdin UI Demo",
  description: "验证从私有 npm 仓库拉取的 @aladdin/ui 包",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

