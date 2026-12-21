import { appNamed } from "@r_masseater/workers-otel/app-name";

/** @hime5 seikin-techniques.app-name.app-name */
export const APP_NAME = "seikin-techniques";

export const { requireAppPrefix } = appNamed(APP_NAME);
