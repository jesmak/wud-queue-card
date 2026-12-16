/**
 * A dashboard card for What's Up Docker's container updates. The containers are grouped by compose
 * project, and services of one project that run the same image are one row, installed together.
 *
 * The updates waiting are always in view, in the order they should be installed, with WUD's own container last. The
 * containers already up to date fold open under them. While nothing waits, the card shows a row per compose project,
 * tiles of what there is, or one line, as its `when_quiet` says.
 *
 * Installing calls `update.install` on the row's entities. The card keeps an eye on what it started, so
 * an install that fails shows on its row while the card is open; WUD itself reports no failures.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { CARD_VERSION, DONE_KEEP } from "./const";
import {
    containerOf,
    follow,
    followQueue,
    isWud,
    mqttAway,
    projectsOf,
    queueEntityId,
    queueOf,
    retryable,
    selectedEntities,
    servicesDone,
    unshownEntities,
} from "./containers";
import type { Followed, Install } from "./containers";
import "./editor";
import { ScrollFade, fadeStyles } from "./fade";
import type { HomeAssistant } from "./hass";
import {
    cardSize,
    filledHeights,
    gridRows,
    heightStyle,
    listHeight,
    removedOptions,
    rowsHeight,
    validHeight,
    validListRows,
    validRows,
    wholeRows,
} from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { idsInfo, lineRest, lookHeader, lookLine, lookMessage, lookScroll, markBar, measureLine, problem, revealIn } from "./look";
import type { LineFit, LinePart } from "./look";
import { ICON_MODES, LAYOUTS, WHEN_QUIET, iconModeOf } from "./types";
import type { Container, Project, Queue, Unit, WudQueueCardConfig } from "./types";

console.info(
    `%c  WUD-QUEUE-CARD \n%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "wud-queue-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/wud-queue-card",
    preview: true,
});

/** An image dated before this has no real build date, such as a placeholder at the start of 1970, and is left out of the oldest. */
const DOCKER_EPOCH = Date.UTC(2013, 0, 1);

const px = (value: string) => parseFloat(value) || 0;

/**
 * Room for a measure read in fractions of a pixel, so a text exactly as wide as its room still fits. Smaller than the
 * 1/64 px a browser lays out in.
 */
const SLACK_PX = 0.01;

/**
 * The least rows the card can be held to. At the narrowest the card's columns give, they fit the header, the status
 * line, the progress bar, a compose project's name, one waiting row with its name and versions wrapped, and the line
 * of those up to date.
 */
const MIN_ROWS = 5;

/** The room between the list and the line under it, as in the styles. */
const LIST_END_PX = 8;

/** Under this width the card's padding is 12 px, and what goes with it tightens. */
const NARROW_PX = 400;

/** How much taller a part gets once its folds have slid open or shut: nothing while none is sliding. */
function slideLeft(part: HTMLElement): number {
    return [...part.querySelectorAll<HTMLElement>(".fold")]
        .filter((fold) => !fold.parentElement?.closest(".fold:not(.open)"))
        .reduce((sum, fold) => {
            const full = fold.classList.contains("open") ? (fold.firstElementChild?.scrollHeight ?? 0) : 0;
            return sum + full - fold.getBoundingClientRect().height;
        }, 0);
}

type HeaderState = "current" | "stopped" | "pending" | "running" | "failed";

const HEADER_ICONS: Record<HeaderState, string> = {
    current: "mdi:check-circle-outline",
    stopped: "mdi:stop-circle-outline",
    pending: "mdi:arrow-up-circle-outline",
    running: "mdi:sync",
    failed: "mdi:alert-circle-outline",
};

/** The header's icon while the card has no state to tell of, as when it has no containers. */
const STATELESS_ICON = "mdi:docker";

/** The formatters of `age()`, by language and unit, as making one takes far longer than using it. */
const ageFormats = new Map<string, Intl.NumberFormat>();

/** Whether a row is installing, by WUD's word or by the install the card or the queue follows. */
function running(unit: Unit, followed: Map<string, Followed>): boolean {
    return unit.installing || followed.get(unit.key)?.status === "running";
}

/** WUD says only what Docker does, so anything but running counts as stopped, whatever Docker calls it. */
function stopped(container: Container): boolean {
    return container.status !== "" && container.status !== "running";
}

@customElement("wud-queue-card")
export class WudQueueCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: WudQueueCardConfig;
    /** Whether the up-to-date rows are open. */
    @state() private open = false;
    /** The compose projects that are open while nothing waits, by key. */
    @state() private opened = new Set<string>();
    /** The installs this card started, by row, until the page is reloaded. */
    @state() private installs = new Map<string, Install>();
    @state() private now = Date.now();
    private timer?: number;
    /** Each container as last seen with a usable entity, for while WUD recreates it. */
    private known = new Map<string, Container>();
    /** A queue action sent and not yet answered. Its button stays disabled meanwhile, so the press shows. */
    @state() private acting = false;
    /** Whether a fold is sliding open or shut, which hides the scrollbar's thumb, as it would change size on every frame. */
    @state() private sliding = false;
    private slideTimer?: number;
    /** Whether the card is under NARROW_PX wide, as measured. */
    @state() private narrow = false;
    /** Whether the header's button is only its icon, as its text would cut the title short. */
    @state() private tight = false;
    /** How the line fits its width, as `measureLine()` measured it. */
    @state() private lineFit: LineFit = { rest: "words", label: true };
    /** As last measured, whether the waiting rows' versions fit beside their names. */
    @state() private beside = false;
    private frame?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());
    /** How each remembered install is going, worked out once per update. */
    private followed = new Map<string, Followed>();
    /** The projects to show, worked out once per update. */
    private projectList: Project[] = [];
    /** The listed entities that have no row, worked out once per update. */
    private unshown: { missing: string[]; away: string[] } = { missing: [], away: [] };

    constructor() {
        super();
        // Fades the edges of the list where it scrolls, through the card's own lifecycle.
        new ScrollFade(
            this,
            () => this.renderRoot.querySelectorAll<HTMLElement>(".list"),
            () => this.config?.hide_scrollbar === true,
        );
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("wud-queue-card-editor");
    }

    public static getStubConfig(): Record<string, unknown> {
        return {};
    }

    public setConfig(config: WudQueueCardConfig): void {
        const error = (key: string, values: Record<string, string> = {}): Error =>
            new Error(translate(browserLanguage(), key).replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match));
        // One entity may be written without a list around it.
        const list = (value: unknown): string[] | undefined => {
            if (value === undefined || (Array.isArray(value) && value.every((v) => typeof v === "string"))) {
                return value as string[] | undefined;
            }
            if (typeof value === "string") {
                return [value];
            }
            throw error("common.invalid_configuration");
        };
        if (!config) {
            throw error("common.invalid_configuration");
        }
        const entities = list(config.entities);
        const exclude = list(config.exclude);
        const manual = list(config.manual);
        const removed = removedOptions(config);
        if (removed.length > 0) {
            throw error("common.removed_options", { options: removed.join(", ") });
        }
        if (!validRows(config, MIN_ROWS)) {
            throw error("common.invalid_rows", { min: String(MIN_ROWS) });
        }
        if (!validHeight(config, MIN_ROWS)) {
            throw error("common.invalid_height", { min: String(rowsHeight(MIN_ROWS)) });
        }
        if (!validListRows(config)) {
            throw error("common.invalid_list_rows");
        }
        if (config.when_quiet !== undefined && !WHEN_QUIET.includes(config.when_quiet)) {
            throw error("common.invalid_when_quiet");
        }
        if (config.layout != null && !LAYOUTS.includes(config.layout)) {
            throw error("common.invalid_layout");
        }
        if (config.read_only != null && typeof config.read_only !== "boolean") {
            throw error("common.invalid_read_only");
        }
        if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
            throw error("common.invalid_icon_mode");
        }
        if (config.icon_color != null && typeof config.icon_color !== "boolean") {
            throw error("common.invalid_icon_color");
        }
        // A quoted "false" would otherwise count as set, and a number as a title or a device would fail later.
        const typed = (value: unknown, type: string): boolean => value === undefined || value === null || typeof value === type;
        const texts = [config.title, config.icon, config.device];
        if (!typed(config.hide_scrollbar, "boolean") || !texts.every((value) => typed(value, "string"))) {
            throw error("common.invalid_configuration");
        }
        this.config = { ...config, entities, exclude, manual };
    }

    public getCardSize(): number {
        return this.config?.layout === "line" ? 2 : cardSize(this.config ?? {});
    }

    // Below 9 columns, a waiting row has too little room left for its name beside its icon and its button. With no rows or height of its own the card
    // follows its content, which the layout tab calls automatic. The line is always one row, and six columns are enough.
    public getGridOptions(): Record<string, unknown> {
        if (this.config?.layout === "line") {
            return { columns: 12, min_columns: 6, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
        }
        const rows = gridRows(this.config ?? {});
        return { columns: 12, min_columns: 9, max_columns: 12, min_rows: MIN_ROWS, ...(rows === undefined ? {} : { rows }) };
    }

    public connectedCallback(): void {
        super.connectedCallback();
        // The clock stops while the card is away, such as on another view. Catch up and restart it.
        this.now = Date.now();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        this.timer = undefined;
        // The timer that would have ended the slide is gone, so a card that comes back mustn't still think it slides.
        window.clearTimeout(this.slideTimer);
        this.sliding = false;
        this.resizes?.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
    }

    protected updated(): void {
        if (!this.isConnected) {
            return;
        }
        const card = this.renderRoot.querySelector("ha-card");
        if (card) {
            this.resizes?.observe(card);
        }
        this.measureSoon();
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            markBar(this, this.renderRoot.querySelector<HTMLElement>(".look-scroll"));
            const width = this.renderRoot.querySelector<HTMLElement>("ha-card")?.offsetWidth ?? 0;
            if (width > 0 && width < NARROW_PX !== this.narrow) {
                this.narrow = !this.narrow;
                return;
            }
            if (this.config?.layout === "line") {
                this.fitLine();
                return;
            }
            if (!this.measureAction()) {
                return;
            }
            // A layout that changes is drawn on the next render, which measures again.
            if (this.measureBeside()) {
                this.fillRows();
            }
        });
    }

    /**
     * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. What
     * that leaves over goes to a list that scrolls, and otherwise is between the list and the line under it. The height
     * is the one the card comes to once its folds have slid, so the card slides there with them rather than a row at a time.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const list = card?.querySelector<HTMLElement>(":scope > .list");
        if (!card) {
            return;
        }
        if (this.layout !== "grid" || heightStyle(this.config ?? {}, this.layout) !== "") {
            card.style.minHeight = "";
            list?.style.removeProperty("max-height");
            return;
        }
        if (!list) {
            // A problem fills the card, so the card is measured without the height it was given the last time.
            card.style.minHeight = "";
            card.style.minHeight = `${wholeRows(card.getBoundingClientRect().height - SLACK_PX)}px`;
            return;
        }
        const box = card.getBoundingClientRect();
        const style = getComputedStyle(card);
        const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
        const line = list.nextElementSibling;
        const under = (line instanceof HTMLElement ? LIST_END_PX + line.getBoundingClientRect().height : 0) + foot;
        const listBox = list.getBoundingClientRect();
        // A scroll height is a whole number, so a list that shows all of its content is measured by its box.
        const tall = (list.scrollHeight > list.clientHeight ? list.scrollHeight : listBox.height) + slideLeft(list);
        const fill = filledHeights(listBox.top - box.top + under, tall, listHeight(this.config ?? {}));
        card.style.minHeight = `${fill.card}px`;
        if (fill.list === undefined) {
            list.style.removeProperty("max-height");
        } else {
            list.style.maxHeight = `${fill.list}px`;
        }
    }

    /**
     * Puts the waiting rows' versions beside their names only when they fit there: when a name's longest word, the gap and
     * the whole version fit in the row's texts, and no row is taller than with its version under its name. Then every
     * waiting row, so the list keeps one layout. The list is held to its drawn height meanwhile, its overflow clipped,
     * so nothing around it moves. Returns false when the layout changed.
     */
    private measureBeside(): boolean {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const list = card?.querySelector<HTMLElement>(":scope > .list");
        const infos = list ? [...list.querySelectorAll<HTMLElement>(".row.unit > .info")] : [];
        if (!card || !list?.clientWidth || infos.length === 0) {
            return true;
        }
        const heights = (): number[] => infos.map((info) => px(getComputedStyle(info).height));
        const was = card.classList.contains("beside");
        // A computed height has six significant digits, which can fall short of the 1/64 px a browser lays out in, and the
        // list held to that would shrink by a fraction while it is measured. So it is held to the 1/64 px it rounds to. Its
        // content is held too, so a list that scrolls keeps its place while the rows measured beside are shorter.
        const content = list.firstElementChild as HTMLElement | null;
        list.style.height = `${Math.round(px(getComputedStyle(list).height) * 64) / 64}px`;
        list.style.overflow = "hidden";
        list.style.overflowAnchor = "none";
        content?.style.setProperty("min-height", `${Math.round(px(getComputedStyle(content).height) * 64) / 64}px`);
        card.classList.remove("beside");
        const under = heights();
        card.classList.add("beside");
        const sideBySide = heights();
        card.classList.add("measuring");
        const fits = infos.every((info, i) => {
            const style = getComputedStyle(info);
            const parts = [...info.children].reduce((sum, part) => sum + px(getComputedStyle(part).width), 0);
            return parts + px(style.columnGap) <= px(style.width) + SLACK_PX && sideBySide[i] <= under[i] + SLACK_PX;
        });
        card.classList.remove("measuring");
        card.classList.toggle("beside", was);
        list.style.height = "";
        list.style.overflow = "";
        list.style.overflowAnchor = "";
        content?.style.removeProperty("min-height");
        if (fits === this.beside) return true;
        this.beside = fits;
        return false;
    }

    /**
     * The header's button gives up its text when the title would be cut short beside it, as measured with the text shown.
     * Returns false when that changed.
     */
    private measureAction(): boolean {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const texts = card?.querySelector(".action") ? [...card.querySelectorAll<HTMLElement>(".look-header .look-title")] : [];
        if (!card || texts.length === 0) {
            return true;
        }
        const was = card.classList.contains("tight");
        card.classList.remove("tight");
        const cut = texts.some((text) => text.scrollWidth > text.clientWidth);
        card.classList.toggle("tight", was);
        if (cut === this.tight) {
            return true;
        }
        this.tight = cut;
        return false;
    }

    /** The card's inline style: the height it is held to, or the most its list takes while it follows its content. */
    private cardStyle(): string {
        return heightStyle(this.config ?? {}, this.layout) || `--wq-list: ${listHeight(this.config ?? {})}px`;
    }

    private cardClass(): string {
        const held = heightStyle(this.config ?? {}, this.layout) !== "";
        return [
            held ? "held" : "follows",
            this.beside && "beside",
            this.narrow && "narrow",
            this.tight && "tight",
            this.sliding && "look-sliding",
        ]
            .filter(Boolean)
            .join(" ");
    }

    private readonly toggleAll = (): void => {
        this.open = !this.open;
        this.slide();
    };

    private toggle(key: string): void {
        const opened = new Set(this.opened);
        if (!opened.delete(key)) {
            opened.add(key);
        }
        this.opened = opened;
        this.slide();
    }

    /** A fold set sliding, until its slide ends, or a second in case no end comes. */
    private slide(): void {
        this.sliding = true;
        window.clearTimeout(this.slideTimer);
        this.slideTimer = window.setTimeout(() => (this.sliding = false), 1000);
        // With motion reduced nothing slides and no slide ends, so what opened is shown once it is drawn.
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
            const before = new Set(this.renderRoot.querySelectorAll(".fold.open"));
            void this.updateComplete.then(() =>
                requestAnimationFrame(() => {
                    this.renderRoot.querySelectorAll<HTMLElement>(".fold.open").forEach((fold) => !before.has(fold) && this.reveal(fold));
                    window.clearTimeout(this.slideTimer);
                    this.sliding = false;
                }),
            );
        }
    }

    /** Scrolls the list to show a fold that opened, with the line that opened it, as it may have opened under the list's edge. */
    private reveal(fold: HTMLElement): void {
        const scroller = fold.closest<HTMLElement>(".list");
        if (!scroller) {
            return;
        }
        const opener = fold.previousElementSibling;
        revealIn(scroller, opener instanceof HTMLElement && opener.matches(".sum") ? opener : fold, fold);
    }

    /** A fold that has slid open is scrolled into view. */
    private readonly slid = (event: TransitionEvent): void => {
        const target = event.target as HTMLElement;
        if (event.propertyName !== "grid-template-rows" || !target.classList?.contains("fold")) {
            return;
        }
        if (target.classList.contains("open")) {
            this.reveal(target);
        }
        // Another fold may still be sliding, as one reversed halfway ends before the one opening beside it.
        const moving = [...this.renderRoot.querySelectorAll(".fold")].some(
            (fold) => fold !== target && (fold.getAnimations?.().length ?? 0) > 0,
        );
        if (!moving) {
            window.clearTimeout(this.slideTimer);
            this.sliding = false;
        }
    };

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (!this.config || !changed.has("hass") || changed.size > 1) {
            return true;
        }
        const previous = changed.get("hass") as HomeAssistant | undefined;
        if (!previous || !this.hass) {
            return true;
        }
        if ((previous.locale?.language ?? previous.language) !== (this.hass.locale?.language ?? this.hass.language)) {
            return true;
        }
        // The registry can arrive after the states, and it tells which entities are WUD's and which is the queue.
        if (previous.entities !== this.hass.entities) {
            return true;
        }
        // Redraw when the queue has changed, when a WUD update entity has, or when one has come or gone.
        const queue = queueEntityId(this.hass);
        if (queue && previous.states[queue] !== this.hass.states[queue]) {
            return true;
        }
        // A listed entity that isn't there or isn't WUD's has no row, but a line of its own.
        if (this.config.entities?.some((id) => previous.states[id] !== this.hass?.states[id])) {
            return true;
        }
        if (this.projectList.length === 0 && mqttAway(previous) !== mqttAway(this.hass)) {
            return true;
        }
        const before = selectedEntities(previous, this.config);
        const after = selectedEntities(this.hass, this.config);
        return before.length !== after.length || after.some((id) => previous.states[id] !== this.hass?.states[id]);
    }

    /**
     * Brings what the card remembers of its installs up to date, and keeps a clock running while one is going.
     * An install is forgotten when its row is gone, which is also what happens when an even newer version
     * comes out, and a finished one after `DONE_KEEP`.
     */
    protected willUpdate(): void {
        this.projectList = this.projects();
        const shown = new Set(this.projectList.flatMap((p) => p.units.flatMap((u) => u.containers.map((c) => c.entity_id))));
        this.unshown = this.hass && this.config ? unshownEntities(this.hass, this.config, shown) : { missing: [], away: [] };
        const units = new Map(this.projectList.flatMap((p) => p.units.map((u) => [u.key, u] as const)));
        const installs = new Map<string, Install>();
        this.followed = new Map();
        for (const [key, install] of this.installs) {
            const unit = units.get(key);
            if (!unit) {
                continue;
            }
            const followed = follow(unit, install, this.now);
            if (followed.status === "done" && this.now - (followed.install.ended ?? this.now) > DONE_KEEP) {
                continue;
            }
            installs.set(key, followed.install);
            this.followed.set(key, followed);
        }
        // Only a new Map is a change to the state, and the old one may be what an update is rendering.
        this.installs = installs;
        // With the WUD Queue integration, the queue tells how each row's install is going.
        const queue = this.hass && queueOf(this.hass);
        if (queue) {
            for (const [key, unit] of units) {
                const followed = followQueue(unit, queue);
                if (followed) {
                    this.followed.set(key, followed);
                }
            }
        }
        // The clock also runs while a finished row waits to be forgotten.
        const ticking = [...this.followed.values()].some((f) => f.status === "running" || f.status === "done");
        if (ticking && this.timer === undefined) {
            this.timer = window.setInterval(() => (this.now = Date.now()), 5000);
        } else if (!ticking && this.timer !== undefined) {
            window.clearInterval(this.timer);
            this.timer = undefined;
        }
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const projects = this.projectList;
        const title = this.config.title ?? this.text("common.title");
        const line = this.config.layout === "line";
        if (projects.length === 0) {
            return this.renderProblem(this.hass, title);
        }

        const followed = this.followed;
        const queue = queueOf(this.hass);
        const active = (unit: Unit) => unit.pending || unit.installing || followed.has(unit.key);
        const pendingProjects = projects.filter((p) => p.units.some(active));
        const currentProjects = projects.filter((p) => !p.units.some(active));
        const pendingUnits = pendingProjects.flatMap((p) => p.units).filter(active);
        const currentCount = currentProjects.reduce((n, p) => n + p.units.length, 0);
        const down = projects.flatMap((p) => p.units.flatMap((u) => u.containers)).filter(stopped).length;
        // The queue takes installs at any time, except while it stops, while a call to it is on its way, or while its
        // sensor is away, as the integration starts. Without the integration, one install runs at a time.
        const busy =
            queueEntityId(this.hass) !== undefined
                ? !queue || queue.stopping || this.acting
                : pendingUnits.some((u) => running(u, followed));

        // In the status line's order, so the icon before the title and the line under it tell of the same thing.
        const state: HeaderState = pendingUnits.some((u) => running(u, followed))
            ? "running"
            : pendingUnits.some((u) => followed.get(u.key)?.status === "failed")
              ? "failed"
              : pendingUnits.some((u) => u.pending)
                ? "pending"
                : down > 0
                  ? "stopped"
                  : "current";
        const status = this.statusText(pendingUnits, followed, queue, down);
        const action = queue && !this.config.read_only ? this.queueAction(queue, pendingUnits, followed) : nothing;
        if (line) {
            const { main, parts } = this.lineParts(projects, pendingUnits, followed, queue, down);
            return this.renderLine(state, action, { main, parts: [...parts, ...this.unshownParts()] });
        }
        const card = (content: unknown) =>
            html`<ha-card class=${this.cardClass()} style=${this.cardStyle()} @transitionend=${this.slid}>
                ${this.header(this.headerIcon(state), title, status, action)}
                ${queue && queue.items.length > 0 ? this.progress(queue) : nothing} ${this.unshownLines()} ${content}
            </ha-card>`;
        const rest = (): TemplateResult =>
            this.fold(
                this.open,
                html`<div class="rest">${currentProjects.map((p) => this.currentProject(p, pendingUnits.length > 0))}</div>`,
            );

        if (pendingUnits.length === 0) {
            const mode = this.config.when_quiet ?? "groups";
            if (mode === "groups") {
                return card(
                    html`<div class="list look-scroll">
                        <div class="body">${currentProjects.map((p) => this.quietProject(p))}</div>
                    </div>`,
                );
            }
            return card(
                html`${mode === "tiles" ? this.tiles() : nothing} ${this.switchLine(currentCount, true)}
                    <div class="list look-scroll"><div class="body">${rest()}</div></div>`,
            );
        }
        return card(
            html`<div class="list look-scroll">
                    <div class="body">
                        ${pendingProjects.map((p) => this.pendingProject(p, active, followed, busy))} ${currentCount > 0 ? rest() : nothing}
                    </div>
                </div>
                ${currentCount > 0 ? this.switchLine(currentCount) : nothing}`,
        );
    }

    /**
     * With no container to show: that none was found, with the IDs of those listed, or that none of them has data right
     * now. Of the header only the icon and the title stay.
     */
    private renderProblem(hass: HomeAssistant, title: string): TemplateResult {
        const line = this.config?.layout === "line";
        const { missing, away } = this.unshown;
        const text =
            missing.length === 0 && (away.length > 0 || mqttAway(hass))
                ? problem("unavailable", this.text("common.unavailable"), { beside: line })
                : problem("missing", this.text("common.no_entities"), { ids: missing, beside: line });
        if (line) {
            return html`<ha-card class="look-line">${text}</ha-card>`;
        }
        const icon = this.headerIcon();
        return html`<ha-card class=${this.cardClass()} style=${this.cardStyle()}>
            ${
                icon === nothing && this.untitled()
                    ? nothing
                    : html`<div class="look-header hd">
                          ${icon}
                          <div class="look-title hd-title" title=${title}>${title}</div>
                      </div>`
            }
            ${text}
        </ha-card>`;
    }

    /** The listed entities that have no row, as a text, an icon and their IDs for each kind there is. */
    private unshownTexts(): { text: string; icon: string; ids: string[] }[] {
        return (
            [
                ["missing", "mdi:help-circle-outline"],
                ["away", "mdi:cloud-off-outline"],
            ] as const
        )
            .map(([kind, icon]) => ({ text: this.count(kind, this.unshown[kind].length), icon, ids: this.unshown[kind] }))
            .filter(({ ids }) => ids.length > 0);
    }

    private unshownLines(): TemplateResult[] {
        return this.unshownTexts().map(
            ({ text, icon, ids }) =>
                html`<div class="look-message unshown">
                    <ha-icon icon=${icon}></ha-icon>
                    <div class="look-message-text"><span class="look-message-words">${text}</span> ${idsInfo(ids)}</div>
                </div>`,
        );
    }

    /** The same on the line, which has no room for the button, so the IDs are its tooltip. */
    private unshownParts(): LinePart[] {
        return this.unshownTexts().map(({ text, icon, ids }) => ({ long: text, icon, short: ids.length, title: ids.join(", ") }));
    }

    /**
     * The icon before the title, which tells at a glance what the status line under it says: its picture unless the user
     * has chosen one, and its colour unless the user has turned it off.
     */
    private headerIcon(state?: HeaderState): TemplateResult | typeof nothing {
        const { icon, icon_color: color } = this.config!;
        const custom = iconModeOf(this.config!) === "custom";
        if (custom && !icon) {
            return nothing;
        }
        const picture = custom ? icon : state ? HEADER_ICONS[state] : STATELESS_ICON;
        return html`<span class="look-disc hd-icon ${color === false ? "" : (state ?? "")}"
            ><ha-icon class=${!custom && state === "running" ? "spin" : ""} icon=${picture!}></ha-icon
        ></span>`;
    }

    /** The line: the state's disc, the status in words in its colour, the rest after it, and the header's button. */
    private renderLine(state: HeaderState, action: unknown, { main, parts }: { main: string; parts: LinePart[] }): TemplateResult {
        const classes = ["as-line", "look-line", `look-fit-${this.lineFit.rest}`, this.lineFit.label ? "" : "look-line-iconic"];
        return html`<ha-card class=${classes.join(" ")}>
            ${this.headerIcon(state)}
            <span class="look-line-main line-tone ${state}" title=${main}>${main}</span>
            ${lineRest(parts, this.lineFit)} ${action}
        </ha-card>`;
    }

    /**
     * What the line says, as the status line does: what is being updated and how far the queue is, what failed and what
     * the run left, what waits and which, what isn't running, or that all is up to date, how many containers there are
     * and in how many compose projects.
     */
    private lineParts(
        projects: Project[],
        units: Unit[],
        followed: Map<string, Followed>,
        queue: Queue | undefined,
        down: number,
    ): { main: string; parts: LinePart[] } {
        const containers = projects.flatMap((p) => p.units.flatMap((u) => u.containers));
        const items = queue?.items ?? [];
        const counted = (status: string) => items.filter((item) => item.status === status).length;
        const queued = counted("queued");
        const stoppedPart: LinePart[] =
            down > 0 ? [{ long: this.count("not_running", down), icon: "mdi:docker", short: down, tone: "warns" }] : [];
        const installing = units.filter((u) => running(u, followed));
        if (installing.length > 0) {
            const done = items.filter((item) => ["done", "failed", "not_run"].includes(item.status)).length;
            return {
                main: this.text("common.updating", { name: installing.map((u) => u.name).join(", ") }),
                parts: [
                    ...(items.length > 1 ? [{ long: `${done + 1}/${items.length}` }] : []),
                    ...(queued > 0 ? [{ long: this.text("line.queued", { n: queued }), icon: "mdi:tray-full", short: queued }] : []),
                ],
            };
        }
        const failed = units.filter((u) => followed.get(u.key)?.status === "failed");
        if (failed.length > 0) {
            const left = counted("not_run");
            return {
                main: this.text("common.failed", { name: failed.map((u) => u.name).join(", ") }),
                parts: left > 0 ? [{ long: this.text("line.not_run", { n: left }), icon: "mdi:tray-full", short: left }] : [],
            };
        }
        const pending = units.filter((u) => u.pending);
        // The names have no icon form: their count would only repeat the one the line starts with.
        const waiting: LinePart[] = pending.length > 0 ? [{ long: pending.map((u) => u.name).join(", ") }] : [];
        if (queue?.state === "stopped") {
            return { main: this.text("common.queue_stopped"), parts: [...waiting, ...stoppedPart] };
        }
        if (pending.length > 0) {
            return { main: this.text("line.pending", { n: pending.length }), parts: [...waiting, ...stoppedPart] };
        }
        const done = counted("done");
        if (done > 0) {
            return { main: this.text("line.done", { n: done }), parts: [{ long: this.text("common.all_current") }, ...stoppedPart] };
        }
        if (down > 0) {
            const names = containers.filter(stopped).map((c) => c.name);
            return { main: this.count("not_running", down), parts: [{ long: names.join(", ") }] };
        }
        const composed = new Set(containers.filter((c) => c.stack).map((c) => `${c.watcher}|${c.stack}`)).size;
        return {
            main: this.text("common.all_current"),
            parts: [
                { long: this.count("containers", containers.length), icon: "mdi:docker", short: containers.length },
                ...(composed > 0 ? [{ long: this.count("projects", composed), minor: true }] : []),
            ],
        };
    }

    /** Measures the line, as `measureLine()` says. */
    private fitLine(): void {
        const fit = measureLine(this.renderRoot, this.lineFit);
        if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) {
            this.lineFit = fit;
        }
    }

    /** The header: the icon and the title, or without a title the status line in its place, and the line under it. */
    private header(icon: TemplateResult | typeof nothing, title: string, status: string, action: unknown): TemplateResult {
        if (this.untitled()) {
            return html`<div class="look-header hd">
                ${icon}
                <div class="look-title hd-title hd-status" title=${status}>${status}</div>
                ${action}
            </div>`;
        }
        return html`<div class="look-header hd">
                ${icon}
                <div class="look-title hd-title" title=${title}>${title}</div>
                ${action}
            </div>
            <div class="look-sub hd-sub" title=${status}>${status}</div>`;
    }

    /** The line of those up to date, with the button that opens them. While nothing waits it is above the list. */
    private switchLine(count: number, quiet = false): TemplateResult {
        const text = this.text("common.current_count", { n: count });
        return html`<div class="switch ${quiet ? "quiet" : ""}">
            <span class="switch-text" title=${text}>${text}</span>
            ${
                this.config?.read_only
                    ? nothing
                    : html`<button class="show" aria-expanded=${this.open ? "true" : "false"} @click=${this.toggleAll}>
                          ${this.text(this.open ? "common.hide" : "common.show")}
                      </button>`
            }
        </div>`;
    }

    /**
     * Tiles for while nothing waits: how many containers and compose projects there are, how many containers aren't
     * running, and the age of the oldest installed image by when it was built.
     */
    private tiles(): TemplateResult {
        const containers = this.projectList.flatMap((p) => p.units.flatMap((u) => u.containers));
        const projects = new Set(containers.filter((c) => c.stack).map((c) => `${c.watcher}|${c.stack}`)).size;
        const down = containers.filter(stopped).length;
        const oldest = containers
            .filter((c) => Date.parse(c.created) >= DOCKER_EPOCH)
            .sort((a, b) => Date.parse(a.created) - Date.parse(b.created))[0];
        const tile = (value: string | number | TemplateResult, name: string, warns = false) =>
            html`<div class="tile ${warns ? "warns" : ""}">
                <div class="tile-name" title=${name}>${name}</div>
                <div class="tile-value">${value}</div>
            </div>`;
        // The oldest image's name seldom fits beside its age, so the two are lines of their own in the value's height.
        const age = oldest
            ? html`<span class="tile-pair"
                  ><span class="tile-line" title=${oldest.name}>${oldest.name}</span
                  ><span class="tile-line">${this.age(oldest.created)}</span></span
              >`
            : "–";
        return html`<div class="tiles">
            ${tile(containers.length, this.text("tile.containers"))} ${tile(projects, this.text("tile.projects"))}
            ${tile(down, this.text("tile.not_running"), down > 0)} ${tile(age, this.text("tile.oldest_image"))}
        </div>`;
    }

    /** A count with its noun, which takes the singular for one. */
    private count(key: string, n: number): string {
        return this.text(`common.${key}${n === 1 ? "_one" : ""}`, { n });
    }

    /** How long ago a date was, as a short count of days, months or years in the viewer's language. */
    private age(date: string): string {
        const days = Math.max(0, Math.floor((Date.now() - Date.parse(date)) / 86_400_000));
        const [n, unit] =
            days < 60 ? [days, "day"] : days < 730 ? [Math.round(days / 30.44), "month"] : [Math.round(days / 365.25), "year"];
        const key = `${this.language()}|${unit}`;
        const format = ageFormats.get(key) ?? new Intl.NumberFormat(this.language(), { style: "unit", unit, unitDisplay: "short" });
        ageFormats.set(key, format);
        return format.format(n);
    }

    /** The line under the title, or in its place without one: what is going on, what is waiting, or what isn't running. */
    private statusText(units: Unit[], followed: Map<string, Followed>, queue: Queue | undefined, down: number): string {
        const installing = units.filter((u) => running(u, followed));
        if (installing.length > 0) {
            return this.text("common.updating", { name: installing.map((u) => u.name).join(", ") });
        }
        const failed = units.filter((u) => followed.get(u.key)?.status === "failed");
        if (failed.length > 0) {
            return this.text("common.failed", { name: failed.map((u) => u.name).join(", ") });
        }
        if (queue?.state === "stopped") {
            return this.text("common.queue_stopped");
        }
        const pending = units.filter((u) => u.pending).length;
        if (pending > 0) {
            return this.text("common.pending_count", { n: pending });
        }
        return down > 0 ? this.count("not_running", down) : this.text("common.all_current");
    }

    /** Whether the title is set empty or to spaces, the one way to have none in the editor, so the status line takes its place. */
    private untitled(): boolean {
        return this.config?.title?.trim() === "";
    }

    /** A project with something to install: a panel with its name when it has several rows, then the rows. */
    private pendingProject(
        project: Project,
        active: (unit: Unit) => boolean,
        followed: Map<string, Followed>,
        busy: boolean,
    ): TemplateResult {
        const rows = project.units.map((unit) =>
            active(unit) ? this.unitRow(unit, followed.get(unit.key), busy) : this.currentRow(unit, false, true),
        );
        if (project.units.length === 1) {
            return html`<div class="plain">${rows}</div>`;
        }
        return html`<div class="panel">${this.projectName(project)} ${rows}</div>`;
    }

    /** A project that is up to date, among the rows that open under the waiting ones. */
    private currentProject(project: Project, slot: boolean): TemplateResult {
        if (project.units.length === 1) {
            return html`<div class="plain">${this.currentRow(project.units[0], false, slot)}</div>`;
        }
        return html`<div class="panel">
            ${this.projectName(project)} ${project.units.map((unit) => this.currentRow(unit, false, slot))}
        </div>`;
    }

    /** A compose project's name with how many containers it has, a panel's first line. */
    private projectName(project: Project): TemplateResult {
        const containers = project.units.reduce((n, u) => n + u.containers.length, 0);
        return html`<div class="grp-h">
            <span class="grp-name" title=${project.name}>${project.name}</span><span class="count">${containers}</span>
        </div>`;
    }

    /**
     * A project's row while nothing waits. One with several rows has its name, how many containers it has and how many
     * of them aren't running, and opens to its rows. One with a single row is that row.
     */
    private quietProject(project: Project): TemplateResult {
        if (project.units.length === 1) {
            return html`<div class="group">${this.currentRow(project.units[0], true)}</div>`;
        }
        const containers = project.units.flatMap((u) => u.containers);
        const down = containers.filter(stopped).length;
        const isOpen = this.opened.has(project.key);
        return html`<div class="group">
            <button class="sum" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.toggle(project.key)}>
                <span class="info"><span class="name" title=${project.name}>${project.name}</span></span>
                <span class="end">
                    ${down > 0 ? html`<span class="away">${this.count("not_running", down)}</span>` : nothing}
                    <span>${this.count("containers", containers.length)}</span>
                    <span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span>
                </span>
            </button>
            ${this.fold(isOpen, html`<div class="panel">${project.units.map((unit) => this.currentRow(unit))}</div>`)}
        </div>`;
    }

    /** A row with an update, or one the card has installed since the page was opened. */
    private unitRow(unit: Unit, followed: Followed | undefined, busy: boolean): TemplateResult {
        const manual = this.manual(unit);
        const status = followed?.status ?? (unit.installing ? "running" : manual ? "manual" : "pending");
        // A finished row shows the version it moved from; the first container that moved stands for all.
        const moved = followed?.install.from ?? {};
        const shown =
            status === "done"
                ? (unit.containers.find((c) => moved[c.entity_id] !== c.installed) ?? unit.containers[0])
                : (unit.containers.find((c) => c.pending) ?? unit.containers[0]);
        const from = status === "done" ? (moved[shown.entity_id] ?? "") : shown.installed;
        const to = status === "done" ? shown.installed : shown.latest;
        const label = this.text("common.install", { name: unit.name });
        // Why it failed, as far as anything told: the reason's text, or without a reason the error as it came.
        const failure = followed?.reason
            ? this.text(`error.${followed.reason}`, { version: shown.installed, message: followed.install.error ?? "" })
            : (followed?.install.error ?? "");
        // A failed row can be tried again. Its error stays under it until then.
        const installs = !manual && (status === "pending" || status === "failed" || status === "not_run");
        // The status is with the name, and the row's end is the button's place whether it has one or not, so every
        // version ends at the same line.
        return html`
            <div class="row unit" role="button" tabindex="0" @click=${() => this.moreInfo(unit)} @keydown=${this.onKey(unit)}>
                ${this.statusIcon(status)}
                <div class="info">
                    <div class="name">
                        ${unit.name}${this.serviceCount(unit, followed)}${
                            installs && status === "pending"
                                ? nothing
                                : html`<span class="pill ${status}">${this.text(`status.${status}`)}</span>`
                        }
                    </div>
                    <span class="ver"
                        ><span class="old"
                            >${from} <span class="arrow"><ha-icon icon="mdi:arrow-right"></ha-icon>→</span></span
                        >
                        <span class="new">${to}</span></span
                    >
                </div>
                <div class="end">
                    ${
                        installs && !this.config?.read_only
                            ? html`<button
                                  class="install"
                                  ?disabled=${busy}
                                  title=${label}
                                  aria-label=${label}
                                  @click=${(event: Event) => this.install(event, unit)}
                              >
                                  <ha-icon icon="mdi:arrow-up"></ha-icon>
                              </button>`
                            : nothing
                    }
                </div>
            </div>
            ${status === "failed" && failure ? html`<div class="errline">${failure}</div>` : nothing}
        `;
    }

    /**
     * An up-to-date row with its version, and a mark when a container of it isn't running. As a compose project's own
     * row while nothing waits it is as tall as the rows that open. Beside waiting rows it keeps their icon's slot empty,
     * so the names start at one line.
     */
    private currentRow(unit: Unit, own = false, slot = false): TemplateResult {
        const down = unit.containers.some(stopped);
        return html`<div
            class="row sib ${own ? "own" : ""} ${down || own ? "" : "muted"}"
            role="button"
            tabindex="0"
            @click=${() => this.moreInfo(unit)}
            @keydown=${this.onKey(unit)}
        >
            ${slot ? html`<span class="ico slot"></span>` : nothing}
            <div class="info">
                <div class="name">
                    ${unit.name}${this.serviceCount(unit)}${
                        down ? html`<span class="pill stopped">${this.text("status.stopped")}</span>` : nothing
                    }
                </div>
            </div>
            <div class="end"><span class="ver">${unit.containers[0].installed}</span></div>
        </div>`;
    }

    /** A waiting row's icon, which tells how its install is going. */
    private statusIcon(status: string): TemplateResult {
        const icons: Record<string, string> = {
            pending: "mdi:docker",
            manual: "mdi:hand-back-right-outline",
            queued: "mdi:timer-sand",
            not_run: "mdi:minus-circle-outline",
            running: "mdi:sync",
            done: "mdi:check",
            failed: "mdi:alert-circle-outline",
        };
        return html`<ha-icon class="ico ${status} ${status === "running" ? "spin" : ""}" icon=${icons[status]}></ha-icon>`;
    }

    /** "5 services", or "2/5 services" while they install. Nothing for a row of one container. */
    private serviceCount(unit: Unit, followed?: Followed): TemplateResult | typeof nothing {
        const n = unit.containers.length;
        if (n < 2) {
            return nothing;
        }
        const label =
            followed?.status === "running"
                ? this.text("common.services_done", { done: servicesDone(unit, followed.install), n })
                : this.text("common.services", { n });
        return html`<span class="count">${label}</span>`;
    }

    /** Content that slides open and shut. A shut one stays in the page, so the change can be animated. */
    private fold(isOpen: boolean, content: TemplateResult): TemplateResult {
        return html`<div class="fold ${isOpen ? "open" : ""}" ?inert=${!isOpen}>
            <div class="fold-in">${content}</div>
        </div>`;
    }

    private async install(event: Event, unit: Unit): Promise<void> {
        // The button is its own thing to click; the row under it opens the entity.
        event.stopPropagation();
        if (!this.hass) {
            return;
        }
        const pending = unit.containers.filter((c) => c.pending);
        // With the integration the queue takes the row, and the card follows the queue. A refusal shows in Home
        // Assistant's own notice, as with the queue's buttons, and the row keeps showing what the queue says.
        if (queueEntityId(this.hass) !== undefined) {
            const installs = new Map(this.installs);
            installs.delete(unit.key);
            this.installs = installs;
            this.call("enqueue", { entity_id: pending.map((c) => c.entity_id) });
            return;
        }
        // Without it, the card sends the install itself and follows it. Services of one compose project can all be sent
        // at once, as WUD installs them one after another.
        const install: Install = {
            at: Date.now(),
            from: Object.fromEntries(unit.containers.map((c) => [c.entity_id, c.installed])),
            targets: Object.fromEntries(unit.containers.map((c) => [c.entity_id, c.pending ? c.latest : c.installed])),
            started: false,
        };
        this.installs = new Map(this.installs).set(unit.key, install);
        this.now = Date.now();
        try {
            await this.hass.callService("update", "install", {}, { entity_id: pending.map((c) => c.entity_id) });
        } catch (error) {
            // Home Assistant refused it, so WUD never got it. Say why on the row.
            const message = error instanceof Error ? error.message : String((error as { message?: unknown })?.message ?? error);
            this.installs = new Map(this.installs).set(unit.key, { ...install, error: message });
        }
    }

    /** A row whose update is made by hand, which WUD can't install, so the card offers no install for it. */
    private manual(unit: Unit): boolean {
        const manual = this.config?.manual ?? [];
        return unit.containers.some((c) => manual.includes(c.entity_id));
    }

    /** Opens a row's entity from the keyboard, as a click does. */
    private onKey(unit: Unit): (event: KeyboardEvent) => void {
        return (event) => {
            if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                this.moreInfo(unit);
            }
        };
    }

    /** The queue's one button: update everything waiting, stop the run, try again after a failure, or clear a finished run. */
    private queueAction(queue: Queue, units: Unit[], followed: Map<string, Followed>): TemplateResult | typeof nothing {
        if (queue.state === "running") {
            return this.actionButton(
                this.text(queue.stopping ? "common.stopping" : "common.stop"),
                "mdi:stop",
                queue.stopping,
                () => this.call("stop"),
                true,
            );
        }
        // A failed run whose containers have all got their updates some other way has nothing to try again, only to put away.
        if (queue.state === "failed") {
            return this.hass && retryable(this.hass, queue)
                ? this.actionButton(this.text("common.retry"), "mdi:refresh", false, () => this.call("retry"))
                : this.actionButton(this.text("common.clear"), "mdi:check", false, () => this.call("clear"));
        }
        const waiting = units
            .filter((u) => u.pending && !this.manual(u) && !["queued", "running"].includes(followed.get(u.key)?.status ?? ""))
            .flatMap((u) => u.containers.filter((c) => c.pending).map((c) => c.entity_id));
        if (waiting.length > 0) {
            return this.actionButton(this.text("common.update_all"), "mdi:update", false, () =>
                this.call("enqueue", { entity_id: waiting }),
            );
        }
        // Nothing to do but finished rows on show: they can be put away before the queue does it by itself.
        if (queue.items.some((i) => i.status === "done")) {
            return this.actionButton(this.text("common.clear"), "mdi:check", false, () => this.call("clear"));
        }
        return nothing;
    }

    /** The header's button, which gives up its text for its icon where the text would cut the title short. Stopping the run keeps both. */
    private actionButton(label: string, icon: string, disabled: boolean, action: () => void, ends = false): TemplateResult {
        return html`<button
            class="action ${ends ? "ghost" : ""}"
            title=${label}
            aria-label=${label}
            ?disabled=${disabled || this.acting}
            @click=${action}
        >
            <ha-icon icon=${icon}></ha-icon><span class="look-line-label">${label}</span>
        </button>`;
    }

    private call(service: string, data: Record<string, unknown> = {}): void {
        if (!this.hass) {
            return;
        }
        this.acting = true;
        // A refused call shows in Home Assistant's own notice. The queue's state is unchanged, and so is the card.
        void this.hass
            .callService("wud_queue", service, data)
            .catch(() => undefined)
            .finally(() => (this.acting = false));
    }

    /** A thin bar with a segment per item of the queue, coloured by how it went. */
    private progress(queue: Queue): TemplateResult {
        return html`<div class="bar" role="presentation">
            ${queue.items.map((item) => html`<span class="seg ${item.status}" title=${item.name}></span>`)}
        </div>`;
    }

    private moreInfo(unit: Unit): void {
        this.dispatchEvent(
            new CustomEvent("hass-more-info", {
                detail: { entityId: unit.containers[0].entity_id },
                bubbles: true,
                composed: true,
            }),
        );
    }

    private projects(): Project[] {
        if (!this.hass || !this.config) {
            return [];
        }
        const hass = this.hass;
        const ids = selectedEntities(hass, this.config);
        // While WUD recreates a container, its entity is briefly without a usable state. A container being installed
        // keeps its last known row meanwhile, so the row and its install aren't lost. One that is really gone has no
        // entity at all.
        const installing = new Set([
            ...[...this.installs.values()].flatMap((install) => Object.keys(install.targets)),
            ...(queueOf(hass)?.items ?? []).flatMap((item) => item.entities.map((e) => e.entity_id)),
        ]);
        for (const id of installing) {
            if (!ids.includes(id) && this.known.has(id) && hass.states[id] !== undefined) {
                ids.push(id);
            }
        }
        const containers = ids
            .map((id) => {
                const state = hass.states[id];
                const container = state && isWud(state) ? containerOf(state) : undefined;
                if (container) {
                    this.known.set(id, container);
                }
                return container ?? this.known.get(id);
            })
            .filter((c): c is Container => c !== undefined);
        // A container whose entity is gone altogether is forgotten.
        for (const id of this.known.keys()) {
            if (hass.states[id] === undefined) {
                this.known.delete(id);
            }
        }
        return projectsOf(containers);
    }

    private text(key: string, values: Record<string, string | number> = {}): string {
        return translate(this.language(), key).replace(/\{(\w+)\}/g, (match, name: string) =>
            name in values ? String(values[name]) : match,
        );
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookLine,
            lookMessage,
            lookScroll,
            css`
                /* A column held to its rows: the header and the bottom line stay put and the list scrolls. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change of its height would animate. */
                    transition: none;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    --wq-info: var(--info-color, #039be5);
                    --wq-neutral: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    /* How far a row's hover reaches past its text. */
                    --wq-tint: 6px;
                }

                /* Under 400 px the card's padding is 12 px. The scrollbar is in its middle, which leaves a hover 4 px. */
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                    --wq-tint: 4px;
                }

                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    text-align: left;
                    cursor: pointer;
                }

                button:focus-visible,
                .row:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -2px;
                }

                .action:focus-visible,
                .show:focus-visible,
                .install:focus-visible {
                    outline-offset: 1px;
                }

                /* The disc before the title takes the colour of the card's state. Green is for nothing to do. */
                :is(.hd-icon, .line-tone).current {
                    --look-state: var(--success-color, #43a047);
                }

                :is(.hd-icon, .line-tone):is(.pending, .running) {
                    --look-state: var(--wq-info);
                }

                :is(.hd-icon, .line-tone).stopped {
                    --look-state: var(--warning-color, #ffa600);
                }

                :is(.hd-icon, .line-tone).failed {
                    --look-state: var(--error-color, #db4437);
                }

                /* The line says the card's status in the state's colour, as the disc beside it. Not named line, which
                   when_quiet's line already is. */
                .line-tone {
                    color: var(--look-state);
                }

                .as-line .warns {
                    color: var(--warning-color, #ffa600);
                }

                /* On a narrow line the button is its icon, as the header's on a tight card. */
                .look-line-iconic .action {
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border-radius: 50%;
                    justify-content: center;
                    --mdc-icon-size: 20px;
                }

                .look-line-iconic .action ha-icon {
                    display: inline-flex;
                }

                /* With no title, the status line takes its place beside the icon, at its own size. */
                .hd-title.hd-status {
                    font-size: 12px;
                    line-height: 16px;
                }

                /* The texts above the list and the line under it keep to one line, cut short with their text as a tooltip. */
                .hd-sub,
                .grp-name,
                .switch-text,
                .tile-name,
                .tile-value {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /* How many of the listed containers have no row. */
                .unshown {
                    margin-top: 8px;
                }

                /* The card's one call to action, so it looks like one on any theme. */
                .action {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12px;
                    line-height: 18px;
                    font-weight: 500;
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                    border-radius: 999px;
                    padding: 5px 12px;
                    white-space: nowrap;
                    --mdc-icon-size: 16px;
                }

                .action ha-icon {
                    display: none;
                }

                /* Stopping the run: the error colour says that it ends something. */
                .action.ghost {
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                }

                .action.ghost ha-icon {
                    display: inline-flex;
                }

                .action:disabled {
                    opacity: 0.5;
                    cursor: default;
                }

                .bar {
                    flex: none;
                    display: flex;
                    gap: 3px;
                    margin-top: 8px;
                }

                .seg {
                    flex: 1 1 0;
                    height: 4px;
                    border-radius: 2px;
                    background-color: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    transition: background-color 0.6s ease-out;
                }

                .seg.running {
                    background-color: color-mix(in srgb, var(--wq-info) 60%, transparent);
                }

                .seg.done {
                    background-color: var(--success-color, #43a047);
                }

                .seg.failed {
                    background-color: var(--error-color, #db4437);
                }

                /* What there is while nothing waits, two tiles side by side. */
                .tiles {
                    flex: none;
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 8px;
                    margin-top: 10px;
                }

                .tile {
                    min-width: 0;
                    padding: 8px 10px;
                    border-radius: 12px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .tile-name {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                .tile-value {
                    font-size: 24px;
                    line-height: 30px;
                }

                /* Two lines in the 30 px of one value, both in the text colour. */
                .tile-pair {
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                    font-size: 13px;
                    line-height: 15px;
                    color: var(--primary-text-color);
                }

                .tile-line {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .tile.warns .tile-value {
                    color: var(--warning-color, #ffa600);
                }

                /*
                 * The room above it is a margin, so the scrollbar starts where the first row does. A row's hover reaches
                 * past its text at both ends: the list makes room for it at its start, and at its end it is the room the
                 * scrollbar leaves.
                 */
                .list {
                    flex: 1 1 auto;
                    min-height: 0;
                    margin-top: 10px;
                    margin-inline-start: calc(-1 * var(--wq-tint));
                    padding-inline-start: var(--wq-tint);
                }

                /*
                 * The scrollbar starts and ends where the list's content does: at a panel's edge, and otherwise at the text
                 * of the first and last rows, whose paddings the track leaves out.
                 */
                .list::-webkit-scrollbar-track {
                    margin-block: 4px;
                }

                .list:has(.group)::-webkit-scrollbar-track {
                    margin-block: 13px;
                }

                .list:has(.body > .panel:first-child, .body > .fold:first-child .rest > .panel:first-child)::-webkit-scrollbar-track {
                    margin-top: 0;
                }

                .list:has(
                        .body > .panel:last-child,
                        .body > .panel:has(+ .fold:not(.open)),
                        .body > .fold.open .rest > .panel:last-child
                    )::-webkit-scrollbar-track {
                    margin-bottom: 0;
                }

                .list:has(.group:last-child > .fold.open)::-webkit-scrollbar-track {
                    margin-bottom: 8px;
                }

                /* Following its content, the list is as tall as its rows, up to the height the config gives it. */
                .follows > .list {
                    flex: 0 1 auto;
                    max-height: var(--wq-list);
                }

                /* The list's end keeps off the line under it. */
                .list + .switch {
                    margin-top: 8px;
                }

                /* Following its content, the line under the list is at the card's end, whatever a whole row leaves over. */
                .follows > .list:not(:last-child) {
                    margin-bottom: 8px;
                }

                .follows > .list + .switch {
                    margin-top: auto;
                }

                /* The card slides to its new height with the fold that changes it. */
                ha-card.look-sliding {
                    transition: min-height var(--ha-animation-duration-normal, 250ms) ease;
                }

                .fold {
                    display: grid;
                    grid-template-rows: 0fr;
                    min-width: 0;
                    transition: grid-template-rows var(--ha-animation-duration-normal, 250ms) ease;
                }

                .fold.open {
                    grid-template-rows: 1fr;
                }

                /* It clips what slides, so it reaches as far as a row's hover does. */
                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                    margin: 0 calc(-1 * var(--wq-tint));
                    padding: 0 var(--wq-tint);
                }

                /* A panel is 10 px from what is before and after it, among the waiting rows and among those that open under them. */
                :is(.body, .rest) > * + .panel,
                :is(.body, .rest) > .panel + .plain,
                .body > * + .fold .rest {
                    margin-top: 10px;
                }

                .grp-h {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 6px 0 7px;
                    font-size: 14px;
                    line-height: 18px;
                    font-weight: 600;
                }

                .grp-name {
                    flex: 0 1 auto;
                }

                .grp-h .count {
                    margin-left: 0;
                    font-weight: 400;
                }

                /*
                 * A compose project is a panel, its name the first line, so what belongs to it is plain to see. The
                 * paddings leave a lit row 4 px from the panel's bottom edge, and the name as much room under it as above.
                 */
                .panel {
                    padding: 4px calc(var(--wq-tint) + 4px) 2px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .panel:not(:has(.grp-h)) {
                    padding-top: 1px;
                }

                /*
                 * A rule above each waiting row but the first after a panel's name, and above each project's row while
                 * nothing waits but the first. It is a line of its own, as wide as the row's text, as one drawn by the row
                 * would bend with its corners.
                 */
                .row.unit::before,
                .group + .group > :is(.sum, .row)::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: var(--wq-tint);
                    right: var(--wq-tint);
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                .grp-h + .row.unit::before,
                :is(.body, .rest) > .plain:first-child > .row.unit::before,
                .panel + .plain > .row.unit::before {
                    content: none;
                }

                .row,
                .sum {
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    width: calc(100% + 2 * var(--wq-tint));
                    box-sizing: border-box;
                    margin: 0 calc(-1 * var(--wq-tint));
                    /* A pixel more above than under, as the lit area is: what the row holds is in the lit area's middle. */
                    padding: 3px var(--wq-tint) 2px;
                    border-radius: 8px;
                    min-height: 40px;
                    cursor: pointer;
                }

                /*
                 * What lights on hover is drawn inside the row. It reaches 4 px past the row's text at its start, and at
                 * its end stops 2 px short of the row, so it stays off the scrollbar. It is 2 px off the rule above the
                 * row and the one under it.
                 */
                .row {
                    /* Keeps the lit area behind the row's own content and in front of what is behind the row. */
                    isolation: isolate;
                }

                .row::after {
                    content: "";
                    position: absolute;
                    inset: 3px 2px 2px calc(var(--wq-tint) - 4px);
                    z-index: -1;
                    border-radius: 8px;
                }

                .sum,
                .row.own {
                    min-height: 44px;
                }

                /* A row outside a panel is as far in as a panel's rows, so every icon, name, version and button is in one column. */
                .plain {
                    padding: 0 calc(var(--wq-tint) + 4px);
                }

                /* The button's place, kept by a row without one. */
                .row.unit > .end {
                    width: 32px;
                }

                /*
                 * A fold's chevron at a row's end stands where the row's content ends, as the row's start does. The
                 * arrow is narrower than its 20 px icon, so the icon is in a box that shows 15 px of it: pointing right
                 * the arrow ends 2 px short of the box's end, pointing down at it. The box clips, so the icon's corners
                 * reach nowhere as it turns, and nothing scrolls sideways for them.
                 */
                .chev-end {
                    flex: none;
                    width: 15px;
                    height: 20px;
                    overflow: hidden;
                }

                .chev-end > .chev {
                    display: flex;
                    width: 20px;
                }

                /* Points right while its fold is shut and turns down as it opens. */
                .chev {
                    flex: none;
                    --mdc-icon-size: 20px;
                    color: var(--secondary-text-color);
                    transition: transform var(--ha-animation-duration-normal, 250ms) ease;
                }

                .sum[aria-expanded="true"] .chev {
                    transform: rotate(90deg);
                }

                /* An opened project's panel keeps off the rule of the project after it. */
                .sum ~ .fold .panel {
                    margin-bottom: 8px;
                }

                .ico {
                    flex: none;
                    display: flex;
                    --mdc-icon-size: 20px;
                    color: var(--secondary-text-color);
                }

                .ico.running {
                    color: var(--wq-info);
                }

                .ico.done {
                    color: var(--success-color, #43a047);
                }

                .ico.failed {
                    color: var(--error-color, #db4437);
                }

                /*
                 * A row in a panel, or as far in as one, is clear of the scrollbar already, so its lit area reaches as
                 * far at its end as at its start and is as far from the panel's edge on both sides.
                 */
                .panel > .row::after,
                .plain > .row::after {
                    right: calc(var(--wq-tint) - 4px);
                }

                .ico.slot {
                    width: 20px;
                }

                .info {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: block;
                }

                /* Names and versions wrap rather than being cut, digests and long build tags included. */
                .name,
                .ver {
                    display: block;
                    line-height: 1.3;
                    overflow-wrap: anywhere;
                }

                /* The name with its count and its status, which go to a new line, from its start, when they don't fit. */
                .name {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 2px 6px;
                    font-size: 14px;
                }

                .ver {
                    font-family: var(--ha-font-family-code, ui-monospace, monospace);
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                .ver .new {
                    color: var(--primary-color);
                    font-weight: 500;
                }

                /*
                 * The old version with its arrow and the new one each break inside only when wider than the line, so a version
                 * that doesn't fit on one line has the new one whole on a line of its own.
                 */
                .ver .old,
                .ver .new {
                    display: inline-block;
                    max-width: 100%;
                }

                /*
                 * The monospace font's arrow is a small dash low on the line, so an icon centred on the digits is drawn in its
                 * place. The arrow stays as text, for reading aloud and copying. Clipped, the box's baseline is its bottom
                 * edge, which puts the icon's middle on the digits' middle. The box is as wide as the arrow's own 9.3 px, so the
                 * line is hardly longer than with the font's arrow.
                 */
                .ver .arrow {
                    display: inline-block;
                    overflow: hidden;
                    width: 10px;
                    height: 14px;
                    vertical-align: -2.5px;
                    font-size: 0;
                    --mdc-icon-size: 14px;
                }

                .ver .arrow ha-icon {
                    display: block;
                    margin-left: -2px;
                }

                .end {
                    flex: none;
                    max-width: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 6px;
                    color: var(--secondary-text-color);
                }

                /* A project's row while nothing waits: its counts are at its end, and go under its name where they don't fit beside it. */
                .sum {
                    flex-wrap: wrap;
                    row-gap: 0;
                }

                .sum .info {
                    flex: 1 0 auto;
                    max-width: 100%;
                }

                .sum .end {
                    max-width: 100%;
                    margin-left: auto;
                    flex-wrap: wrap;
                    gap: 0 8px;
                    font-size: 12px;
                    white-space: nowrap;
                }

                .away {
                    color: var(--warning-color, #ffa600);
                }

                .muted {
                    opacity: 0.62;
                }

                .count {
                    display: inline-block;
                    font-size: 12px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                    background: var(--wq-neutral);
                    border-radius: 999px;
                    padding: 0 8px;
                    margin-left: 6px;
                    white-space: nowrap;
                }

                .name > .count,
                .name > .pill {
                    margin-left: 0;
                }

                /* Out by 2 px, which leaves its 28 px hover disc 4 px from the lit row's end, as the text is from its start. */
                .install {
                    margin-right: -2px;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                    display: grid;
                    place-items: center;
                    --mdc-icon-size: 20px;
                }

                .install:disabled {
                    opacity: 0.35;
                    cursor: default;
                }

                .pill {
                    display: inline-flex;
                    align-items: center;
                    font-size: 12px;
                    line-height: 18px;
                    border-radius: 999px;
                    padding: 0 8px;
                    white-space: nowrap;
                    background: var(--wq-neutral);
                    color: var(--secondary-text-color);
                }

                .pill.running {
                    background: color-mix(in srgb, var(--wq-info) 15%, transparent);
                    color: var(--wq-info);
                }

                .pill.done {
                    background: color-mix(in srgb, var(--success-color, #43a047) 15%, transparent);
                    color: var(--success-color, #43a047);
                }

                .pill.failed {
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                    color: var(--error-color, #db4437);
                }

                .pill.stopped {
                    background: color-mix(in srgb, var(--warning-color, #ffa600) 15%, transparent);
                    color: var(--warning-color, #ffa600);
                }

                .spin {
                    animation: spin 1.4s linear infinite;
                }

                @keyframes spin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                /* A notice belongs to the row above it: it keeps off that row's hover and is as wide as it. */
                .errline {
                    margin: 2px -4px;
                    padding: 6px 9px;
                    border-radius: 8px;
                    font-size: 12px;
                    color: var(--error-color, #db4437);
                    background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent);
                }

                /* As the last thing a panel shows, a notice is as far from its end as from its sides. */
                .panel > .errline:last-child {
                    margin-bottom: 0;
                }

                /* A thin row that can't fit its name and version side by side puts the version under the name. */
                .row.sib {
                    min-height: 26px;
                    padding-top: 2px;
                    padding-bottom: 1px;
                    flex-wrap: wrap;
                    row-gap: 0;
                }

                .row.sib.own {
                    min-height: 44px;
                }

                /*
                 * A pill on the name's line keeps 3 px off the lit row's edges, also where the line wraps. So a row with
                 * its versions under the name is taller than one with them beside it, and so is a thin row with a pill.
                 */
                ha-card:not(.beside) .row.unit {
                    padding-top: 6px;
                    padding-bottom: 5px;
                }

                .row.sib:not(.own):has(.pill, .count) {
                    min-height: 30px;
                    padding-top: 6px;
                    padding-bottom: 5px;
                }

                .row.sib:not(.own) .name {
                    font-size: 13px;
                }

                .row.sib .info {
                    flex: 1 0 auto;
                    max-width: 100%;
                }

                .row.sib .end {
                    margin-left: auto;
                    max-width: 100%;
                }

                .switch {
                    flex: none;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                    width: 100%;
                    box-sizing: border-box;
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                    padding-top: 9px;
                    font-size: 12px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                }

                /* While nothing waits, the line of those up to date is above the list. */
                .switch.quiet {
                    margin-top: 10px;
                }

                /* Where the button's text would cut the title short, as measured, the button is only its icon. */
                .tight .action {
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border-radius: 50%;
                    justify-content: center;
                    --mdc-icon-size: 20px;
                }

                .tight .action ha-icon {
                    display: inline-flex;
                }

                .tight .action span {
                    display: none;
                }

                /*
                 * A waiting row's versions go beside its name when every waiting row's fit there, as measured, on one
                 * line. Its name wraps between words only, as its longest word was measured to fit.
                 */
                .beside .row.unit > .info {
                    display: flex;
                    align-items: baseline;
                    justify-content: space-between;
                    gap: 16px;
                }

                .beside .row.unit > .info > .name {
                    overflow-wrap: break-word;
                }

                .beside .row.unit > .info > .ver {
                    flex: none;
                    white-space: nowrap;
                    text-align: end;
                }

                /*
                 * An up-to-date row beside waiting ones keeps a button's 32 px and the gap free, as they do, so every version
                 * ends at the same line.
                 */
                .beside .row.sib:has(.slot) {
                    padding-right: calc(var(--wq-tint) + 42px);
                }

                /* Measuring: each name at its longest word, never broken inside one, beside its whole version. */
                .measuring .row.unit > .info > .name {
                    flex: none;
                    width: min-content;
                    overflow-wrap: normal;
                }

                /* A touch leaves nothing lit, and nothing lights in the primary colour, which is for what is chosen. */
                @media (hover: hover) {
                    /* A row opens its entity. */
                    .row:hover::after {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }

                    .sum:hover .chev,
                    .show:hover {
                        color: var(--primary-text-color);
                    }

                    /*
                     * A click of its own on a row that is lit already, so its disc is a tint on the row's: 28 px inside
                     * the button's 32, which keeps it off the lit row's edges.
                     */
                    .install:not(:disabled):hover {
                        color: var(--primary-text-color);
                        background: radial-gradient(
                            closest-side,
                            color-mix(in srgb, var(--secondary-text-color) 24%, transparent) calc(100% - 2.5px),
                            transparent calc(100% - 2px)
                        );
                    }

                    .action.ghost:not(:disabled):hover {
                        filter: none;
                        background: color-mix(in srgb, var(--error-color, #db4437) 26%, transparent);
                    }

                    .action:not(:disabled):hover {
                        filter: brightness(1.1);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .spin {
                        animation: none;
                    }

                    .fold,
                    .chev,
                    .seg,
                    ha-card.look-sliding {
                        transition: none;
                    }
                }
            `,
            fadeStyles,
        ];
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "wud-queue-card": WudQueueCard;
    }
}
