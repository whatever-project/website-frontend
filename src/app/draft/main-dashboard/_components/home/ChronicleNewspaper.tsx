"use client"

import { useState } from "react"
import { LuArrowUpRight as ArrowUpRight } from "react-icons/lu"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../../../skeleton-mockup/_observatory/dialog"
import { INITIAL_COMMUNITY, type Article } from "../../../skeleton-mockup/_observatory/community"
import { DISPATCH_IMAGE, formatDate } from "../../../skeleton-mockup/_observatory/chronicle"

/**
 * "The Aethermoor Chronicle" under the Emergency Event Notice Card. The markup and styles are the newspaper of Example 4 (skeleton-mockup/observatory-2), except that its picture
 * has no brown frame / caption bar and no pause button (it always moves slowly). The stylesheet (_styles/chronicle-np.css) is that page's CSS cut down to the newspaper and its
 * article dialog, scoped to .md-np so nothing else on the dashboard changes. Articles are mock data (skeleton-mockup/_observatory/community.ts, from the attached project's seed);
 * a headline, the picture or "read more" opens the full article in a dialog.
 */
export default function ChronicleNewspaper() {
  const [selected, setSelected] = useState<Article | null>(null)
  const articles = INITIAL_COMMUNITY.articles
  const main = articles.find((a) => a.isMain) ?? articles[0]
  const subs = articles.filter((a) => a.id !== main?.id).slice(0, 3)
  if (!main) return null

  return (
    <div className="md-np md-np-paper">
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Noto+Serif+Thai:wght@400;500;600;700&display=swap" />
      {/* the shadow sits on this wrapper: the paper itself is clipped to its torn edge (clip-path), which would cut off its own shadow */}
      <div className="md-np-shadow">
      <article className="newspaper paper" aria-labelledby="md-np-headline">
        <div className="newspaper-masthead">
          <span>ฉบับที่ ๑๒๘ · พฤหัสบดี ๓ ธันวาคม</span>
          <span className="masthead-title">The Aethermoor Chronicle</span>
          <span>ราคา ๒ เหรียญทองแดง</span>
        </div>
        <div className="headline-block">
          <span className="news-category">{main.category} · รายงานพิเศษ</span>
          <button type="button" className="headline-link" onClick={() => setSelected(main)}>
            <h1 id="md-np-headline">{main.headline}</h1>
          </button>
          <p className="article-byline">เรื่องโดย {main.authorName}</p>
        </div>
        <div className="main-story-grid">
          <div className="living-illustration is-living">
            <button type="button" className="illustration-button" onClick={() => setSelected(main)} aria-label="เปิดอ่านข่าวพาดหัว">
              {/* eslint-disable-next-line @next/next/no-img-element -- static import URL from the shared mock assets */}
              <img src={DISPATCH_IMAGE} alt="กวางเงินเหนือหลังคานครเอเธอร์มัวร์และฝูงนกเค้าใต้พระจันทร์" />
            </button>
          </div>
          <div className="story-lede">
            <p>{main.excerpt}</p>
            <p className="dropcap">{main.body.split("\n")[0].slice(0, 230)}…</p>
            <button type="button" className="ink-link" onClick={() => setSelected(main)}>
              อ่านรายงานฉบับเต็ม <ArrowUpRight size={17} />
            </button>
          </div>
        </div>
        <div className="substories">
          {subs.map((a) => (
            <button type="button" className="substory" key={a.id} onClick={() => setSelected(a)}>
              <span>{a.category}</span>
              <h3>{a.headline}</h3>
              <p>{a.excerpt}</p>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          ))}
        </div>
      </article>
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="dialog-paper article-dialog">
          <DialogHeader>
            <span className="dialog-eyebrow">{selected?.category} · THE AETHERMOOR CHRONICLE</span>
            <DialogTitle>{selected?.headline}</DialogTitle>
            <DialogDescription>
              {selected?.authorName} · {selected ? formatDate(selected.publishedAt) : ""}
            </DialogDescription>
          </DialogHeader>
          {/* eslint-disable-next-line @next/next/no-img-element -- static import URL from the shared mock assets */}
          {selected?.isMain && <img className="dialog-article-image" src={DISPATCH_IMAGE} alt="นครเอเธอร์มัวร์ภายใต้กวางเงิน" />}
          <p className="article-dialog-lede">{selected?.excerpt}</p>
          <div className="article-full-copy">
            {selected?.body
              .split("\n")
              .filter(Boolean)
              .map((p) => (
                <p key={p}>{p}</p>
              ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
