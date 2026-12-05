export function getTicketsHref(isAuthenticated: boolean) {
  return isAuthenticated
    ? "/dashboard/tickets"
    : "/login?callbackUrl=%2Fdashboard%2Ftickets";
}
