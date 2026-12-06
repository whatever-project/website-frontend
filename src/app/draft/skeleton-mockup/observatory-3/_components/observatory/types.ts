import type { HomeData as CommunityHomeData } from "../../../_observatory3/community";

export type HomeData = CommunityHomeData;
export type Moment = HomeData["moments"][number];
export type Article = HomeData["articles"][number];
export type Quest = HomeData["quests"][number];
export type Notice = HomeData["notices"][number];
export type CelestialEvent = HomeData["events"][number];
export type Thread = HomeData["threads"][number];
export type Patron = HomeData["patrons"][number];
export type Arrival = HomeData["arrivals"][number];
export type Faction = HomeData["factions"][number];
export type CommunityStats = NonNullable<HomeData["stats"]>;
