import "./globals.css";
import { ReactNode } from "react";
import { Providers } from "./providers";

export const metadata = {
  title: "AtCoder Study Dashboard",
  description: "Contest × Problem progress tracker"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="layout">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
