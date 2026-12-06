"use client"

import { useSkeleton } from "../SkeletonContext"
import Hero from "./Hero"
import MagicalMoments from "./MagicalMoments"
import { useShowArc } from "../frame/useShowArc"
import ChronicleNewspaper from "./ChronicleNewspaper"
import { useShowChronicle } from "../frame/useShowChronicle"
import { useShowBoard } from "../frame/useShowBoard"
import { useUnify } from "../frame/useUnify"
import SkyBackdrop from "./SkyBackdrop"
import GrandHub from "./GrandHub"
import SeventhSeal from "./SeventhSeal"
import LiveUpdates from "./LiveUpdates"
import MembersBoard from "./MembersBoard"
import EmergencyEventNoticeCard from "./EmergencyEventNoticeCard"
import ChronicleNotices, { PatchCompare } from "./ChronicleNotices"
import { useComparePatch } from "../frame/useComparePatch"
import Dashboard3 from "./Dashboard3"
import { useDashboard3 } from "../frame/useDashboard3"
import { useDraftLang } from "@/components/DraftLang"
import { EMERGENCY_EVENT_BY_LANG } from "../../_mock/emergencyEvent"
import { useShowDashboardContent } from "../frame/useShowDashboardContent"
import { useShowEmergencyCard } from "../frame/useShowEmergencyCard"

/** View 1 of 3: the main page. Kept mounted (hidden) while other views are shown so its state survives. */
export default function HomeView() {
  const { view, open } = useSkeleton()
  const { lang } = useDraftLang() // draft language (th / en), shared with the other drafts
  const [showChronicle] = useShowChronicle() // preview switch of the newspaper next to the emergency card
  const [unify] = useUnify() // preview switch: shared rim light / shadow / pins / floating motion for the four cards
  const [showBoard] = useShowBoard() // preview switch: one shared glass panel behind the arc, the card and the newspaper
  const [showArc] = useShowArc() // preview switch: the arc of latest-replier avatars
  const [dashboard3] = useDashboard3() // preview switch: the fixed game-like page with sliding cards (replaces everything under the hero)
  const [showEmergencyCard] = useShowEmergencyCard() // preview switch of the NEW emergency card (independent of the others)
  const [showDashboardContent] = useShowDashboardContent() // temporary preview flag: false = Hero + sky only
  const [comparePatch] = useComparePatch() // preview switch: the black and lilac patch papers side by side
  return (
    <main id="view-home" className={dashboard3 ? "is-d3" : undefined} hidden={view.name !== "home"}>
      <SkyBackdrop />
      <Hero overlay={dashboard3 ? <Dashboard3 /> : undefined} />
      {!dashboard3 && (
      <>
      <div className={`md-board${showBoard ? " is-glass" : ""}${unify ? " md-unify" : ""}`}>
        <div className="md-arc-zone">
          {showArc && <MagicalMoments />}
        </div>
        {(showEmergencyCard || showChronicle) && (
          <div className="md-feature-row">
            {showEmergencyCard && (
              <div className="md-feature-col">
                <EmergencyEventNoticeCard data={EMERGENCY_EVENT_BY_LANG[lang]} onButtonClick={() => open("emergency")} />
                <ChronicleNotices />
              </div>
            )}
            {showChronicle && (
              <div className="md-feature-np">
                <ChronicleNewspaper />
              </div>
            )}
          </div>
        )}
        {comparePatch && <PatchCompare />}
      </div>
      {showDashboardContent ? (
        <>
          <GrandHub />
          <SeventhSeal />
          <LiveUpdates />
          <MembersBoard />
        </>
      ) : (
        // keeps enough sky below the hero to inspect the transition and the clouds by scrolling (height comes from sky-mist.css)
        <div className="sk-preview-sky" aria-hidden />
      )}
      </>
      )}
    </main>
  )
}
