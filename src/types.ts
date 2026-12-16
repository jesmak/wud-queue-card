import type { LovelaceCardConfig } from "./hass";
import type { SizeConfig } from "./list-size";

/** What the card shows while nothing waits: a row per compose project, tiles of what there is, or one line. */
export type WhenQuiet = "groups" | "tiles" | "line";

export const WHEN_QUIET: WhenQuiet[] = ["groups", "tiles", "line"];

export type Layout = "full" | "line";

/** The first is the default. */
export const LAYOUTS: Layout[] = ["full", "line"];

export type IconMode = "auto" | "custom";

/** The first is the default. */
export const ICON_MODES: IconMode[] = ["auto", "custom"];

export function iconModeOf(config: Pick<WudQueueCardConfig, "icon_mode" | "icon">): IconMode {
    return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

export interface WudQueueCardConfig extends LovelaceCardConfig, SizeConfig {
    /** Shown at the top of the card. Without one the card is titled in the viewer's language. */
    title?: string;
    /** `auto` is the state's icon, `custom` the one in `icon`, or none without one. An `icon` without a mode is `custom`. */
    icon_mode?: IconMode;
    icon?: string;
    /** Whether the icon is in the state's colour, as it is by default. */
    icon_color?: boolean;
    /** Every WUD update entity of this device. Without `device` or `entities`, every WUD update entity there is. */
    device?: string;
    /** The update entities to show, instead of finding them. */
    entities?: string[];
    /** Update entities left out, in either mode. */
    exclude?: string[];
    /** Update entities whose updates are shown but made by hand, so their rows have no install button. */
    manual?: string[];
    /** Without it, a row per compose project. */
    when_quiet?: WhenQuiet;
    /** Set in YAML only, for a kiosk: what scrolls shows only its fading edges, and no scrollbar. */
    hide_scrollbar?: boolean;
    /** The whole card, or a single row with its status. */
    layout?: Layout;
    /** No buttons, for a dashboard nobody touches. A row still opens its entity's dialog. */
    read_only?: boolean;
}

/** A container as the card shows it, read from WUD's update entity. */
export interface Container {
    entity_id: string;
    /** The WUD watcher, one per Docker host. */
    watcher: string;
    /** The compose project, or empty for a container started without compose. */
    stack: string;
    /** The compose service, or the container's name without compose. */
    name: string;
    /** The image without its tag, such as `library/node`. */
    image: string;
    installed: string;
    latest: string;
    pending: boolean;
    installing: boolean;
    /** Docker's state of the container as WUD saw it, such as `running`, or empty when WUD doesn't say. */
    status: string;
    /** When the installed image was built, as an ISO date, or empty when WUD doesn't say. */
    created: string;
}

/**
 * What one row of the card stands for: a container, or several services of one compose project that
 * run the same image. Those are installed together, so their lines in the compose file stay in step.
 */
export interface Unit {
    key: string;
    name: string;
    containers: Container[];
    pending: boolean;
    installing: boolean;
    /** WUD's own container, which always goes last. */
    wud: boolean;
}

/** The units of one compose project. A container without compose is a project of its own. */
export interface Project {
    key: string;
    name: string;
    units: Unit[];
}

export type RowStatus = "pending" | "queued" | "running" | "done" | "failed" | "not_run";

/** One item of the WUD Queue integration's queue, as its sensor lists it. */
export interface QueueItem {
    name: string;
    status: "queued" | "running" | "done" | "failed" | "not_run";
    reason: "service" | "start" | "version" | "timeout" | null;
    error: string | null;
    entities: { entity_id: string; from: string; to: string; status: string }[];
}

/** The WUD Queue integration's queue, read from its sensor. */
export interface Queue {
    state: "idle" | "running" | "stopped" | "failed";
    stopping: boolean;
    items: QueueItem[];
}
