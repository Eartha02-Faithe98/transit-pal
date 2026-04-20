import Link from "next/link";
import { MapPin, TrainFront, FileText, FileCode } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto flex max-w-xl flex-col gap-8 px-5 py-12 sm:py-20">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-accent">
            <TrainFront className="size-6" aria-hidden />
            <span className="text-sm font-medium tracking-wide">TransitPal</span>
          </div>
          <h1 className="text-3xl font-bold leading-tight text-foreground sm:text-4xl">
            用繁體中文看懂
            <br />
            東京與上海的地鐵
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            為台灣旅客設計的地鐵路線查詢工具。MVP 僅支援東京、上海兩城。
          </p>
        </header>

        <section
          aria-labelledby="status-heading"
          className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm"
        >
          <h2 id="status-heading" className="text-lg font-semibold">
            專案狀態
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            目前處於 <span className="font-medium text-foreground">M1 — 專案骨架</span> 階段。
            UI 與功能將於後續里程碑逐步實作。
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <MapPin className="size-4 text-accent" aria-hidden />
              <span>城市：東京、上海（MVP）</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4 text-accent" aria-hidden />
              <span>介面語言：繁體中文</span>
            </li>
          </ul>
        </section>

        <nav aria-label="專案文件" className="flex flex-col gap-2 text-sm">
          <Link
            href="/PRD.md"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-card-foreground transition-colors hover:border-accent/40 hover:bg-accent/5"
          >
            <FileText className="size-4" aria-hidden />
            <span>產品需求文件 (PRD.md)</span>
          </Link>
          <Link
            href="/SDD.md"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-card-foreground transition-colors hover:border-accent/40 hover:bg-accent/5"
          >
            <FileCode className="size-4" aria-hidden />
            <span>技術設計文件 (SDD.md)</span>
          </Link>
        </nav>

        <footer className="pt-4 text-xs text-muted-foreground">
          <p>© 2026 TransitPal · 個人作品</p>
        </footer>
      </div>
    </main>
  );
}
