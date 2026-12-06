// where each role lands after login
export const homeFor = (role) =>
  ({ admin: "/admin", owner: "/dashboard", staff: "/dashboard", customer: "/account" })[role] || "/";