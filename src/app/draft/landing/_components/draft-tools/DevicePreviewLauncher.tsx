"use client"

import type { Season } from "../../_utils/assets"
import DeviceButtons from "./DeviceButtons"
import DraggablePanel from "./DraggablePanel"
import { DEV_PREVIEW_ENABLED } from "./devPreviewFlag"
import styles from "./PreviewPanel.module.css"
import { PreviewCollapsible } from "./PreviewCollapse"
import { enterDevicePreview, type PreviewSnapshot } from "./previewRoute"
import SeasonButtons from "./SeasonButtons"

interface DevicePreviewLauncherProps {
  snapshot: PreviewSnapshot
  /** Backdrop season chosen here (null = Auto, the season of the site date). */
  season: Season | null
  /** Season of the site date: what "Auto" shows. */
  siteSeason: Season
  onSeasonChange: (season: Season | null) => void
}

/**
 * Developer-only panel on the normal landing page (while the login is closed): pick a device to leave the normal page and inspect the real
 * page at that viewport size, and pick a season to preview its backdrop. Same box as the login dialog's PreviewPanel (bottom-left,
 * collapsible, draggable and resizable; position, size and collapsed state are shared with it through localStorage). The login dialog
 * has the device buttons in its own Preview panel. Draft only: never rendered in production, not part of the live page.
 */
export default function DevicePreviewLauncher({ snapshot, season, siteSeason, onSeasonChange }: DevicePreviewLauncherProps) {
  if (!DEV_PREVIEW_ENABLED) return null
  return (
    <DraggablePanel
      className={`${styles.panel} fixed bottom-3 left-3 z-50 max-w-[calc(100vw-1.5rem)] border border-[#c9ad77] bg-[#f6ecd2]/95 p-3 font-ui text-[12px] text-[#3a2c1a] shadow sm:max-w-sm`}
    >
      <div data-dev-preview>
        <PreviewCollapsible title="Preview (draft only)" defaultCollapsed>
          {/* Preview device (draft only): desktop <-> mobile / tablet viewport. */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="parch-label mr-1">Device</span>
            <DeviceButtons value="desktop" onSelect={(device) => device !== "desktop" && enterDevicePreview(device, snapshot)} />
          </div>
          {/* Preview season (draft only): which backdrop is shown. Auto = the season of the site date. */}
          <div className="mt-2 flex flex-wrap items-stretch gap-1.5 border-t border-[#c9ad77]/60 pt-2">
            <span className="parch-label mr-1 self-center">Season</span>
            <SeasonButtons value={season} siteSeason={siteSeason} onSelect={onSeasonChange} />
          </div>
        </PreviewCollapsible>
      </div>
    </DraggablePanel>
  )
}
