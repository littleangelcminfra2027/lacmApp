/** What happened on a site on one day, written by the site in charge. */
export interface DailyReport {
  siteId: string;
  /** ISO date. */
  date: string;
  workDone: string;
  issues: string;
}
