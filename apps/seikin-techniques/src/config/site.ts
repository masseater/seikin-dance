import { portfolio } from "@r_masseater/cloudflare-site/portfolio";

/** @hime5 seikin-techniques.site.base-path */
export const BASE_PATH = "/seikin-techniques";

/** @hime5 seikin-techniques.site.site */
export const site = {
  url: `${portfolio().url}${BASE_PATH}`,
  name: "セイキンダンスで再現する表現技法",
} as const;
