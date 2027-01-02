/** Public marketing site (the nav "Website" link). */
export const MAIN_SITE_URL = "https://anganbaari.com";

/** Django REST API base, no trailing slash. Overridable per build. */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? `${MAIN_SITE_URL}/api/v1`;
