export const AUTH_CHANGED_EVENT = "mission-edu:auth-changed";
export const POINTS_CHANGED_EVENT = "mission-edu:points-changed";

export type PointsChangedDetail = {
  pointsBalance: number;
  streak: number;
  longestStreak: number;
  awarded: number;
};

export function notifyAuthChanged(): void {
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function notifyPointsChanged(detail: PointsChangedDetail): void {
  window.dispatchEvent(new CustomEvent<PointsChangedDetail>(POINTS_CHANGED_EVENT, { detail }));
}
