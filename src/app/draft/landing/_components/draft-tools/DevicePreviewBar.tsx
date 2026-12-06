"use client"

import DeviceButtons from "./DeviceButtons"
import DraggablePanel from "./DraggablePanel"
import { usePreviewCollapsed } from "./PreviewCollapse"
import { usePreviewExtras } from "./PreviewExtras"
import { replacePreviewSearch, writeDeviceParams } from "./previewRoute"


/**
 * The "Device" bar of GenericDevicePreview, as a floating panel: it sits ABOVE page decorations (z-index 200, over the main-dashboard frame),
 * can be dragged anywhere (same behaviour as the signup / landing preview panels) and collapses to a small icon-only button.
 * Pages can add their own switches to it through <PreviewExtras> (rendered into the slot below).
 */
export default function DevicePreviewBar() {
  const [collapsed, toggle] = usePreviewCollapsed()
  const extras = usePreviewExtras()

  return (
    <div data-dev-preview>
      <DraggablePanel
        className="fixed top-3 left-3 z-[200] max-w-[calc(100vw-1.5rem)] border border-[#c9ad77] bg-[#f6ecd2]/95 p-1.5 font-ui text-[12px] text-[#3a2c1a] shadow"
        storageKey="draft-generic-preview-pos"
        sizeKey="draft-generic-preview-size"
        anchorTop
      >
        <div className="flex items-center gap-1.5">
          {/* drag grip (the panel moves when pressed anywhere that is not a button / input; this makes the collapsed icon easy to grab) */}
          <span aria-hidden className="flex h-7 w-3 shrink-0 cursor-grab items-center justify-center text-[#a38650]">
            <svg viewBox="0 0 6 14" width="6" height="14" fill="currentColor">
              <circle cx="1.5" cy="2" r="1.1" /><circle cx="4.5" cy="2" r="1.1" /><circle cx="1.5" cy="7" r="1.1" /><circle cx="4.5" cy="7" r="1.1" /><circle cx="1.5" cy="12" r="1.1" /><circle cx="4.5" cy="12" r="1.1" />
            </svg>
          </span>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={!collapsed}
            aria-controls="draft-preview-body"
            aria-label={collapsed ? "ขยาย Preview state" : "ย่อ Preview state"}
            title={collapsed ? "ขยาย Preview state" : "ย่อเป็นไอคอน"}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border border-[#b89a63] text-[#6b5533] hover:border-[#8a6a35] hover:text-[#3a2c1a]"
          >
            {collapsed ? (
              /* sliders icon: "open the preview controls" */
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" />
              </svg>
            ) : (
              /* minimise icon */
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 12h12" />
              </svg>
            )}
          </button>
          {!collapsed && <span className="parch-label px-1">Preview state</span>}
        </div>

        <div id="draft-preview-body" hidden={collapsed} className="mt-1.5 space-y-1.5 px-1 pb-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="parch-label mr-1">Device</span>
            <DeviceButtons value="desktop" onSelect={(device) => device !== "desktop" && replacePreviewSearch((p) => writeDeviceParams(p, device))} />
          </div>
          {/* page-specific switches go here */}
          {extras && <div className="grid w-60 max-w-full gap-1.5">{extras}</div>}
        </div>
      </DraggablePanel>
    </div>
  )
}