import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DONE_KEEP, START_TIMEOUT } from "../src/const";
import "../src/wud-queue-card";
import type { WudQueueCard } from "../src/wud-queue-card";
import type { HassEntity, HomeAssistant } from "../src/hass";
import type { Queue, QueueItem, WudQueueCardConfig } from "../src/types";
import { entity, hass, sample } from "./fixtures";

async function card(state: HomeAssistant, config: Partial<WudQueueCardConfig> = {}, layout?: string): Promise<WudQueueCard> {
    const element = document.createElement("wud-queue-card") as WudQueueCard;
    element.layout = layout;
    element.setConfig({ type: "custom:wud-queue-card", ...config });
    element.hass = state;
    document.body.append(element);
    await element.updateComplete;
    return element;
}

function shadow(element: WudQueueCard): ShadowRoot {
    const root = element.shadowRoot;
    if (!root) {
        throw new Error("the card rendered nothing");
    }
    return root;
}

/** What a viewer sees: the elements that aren't inside a shut section. */
function visible<E extends Element = Element>(root: ShadowRoot, selector: string): E[] {
    return [...root.querySelectorAll<E>(selector)].filter((e) => !e.closest(".fold:not(.open)"));
}

function names(root: ShadowRoot, selector: string): string[] {
    return visible(root, `${selector} .name`).map((n) => n.textContent?.replace(/\s+/g, " ").trim() ?? "");
}

function lines(root: ShadowRoot): string[] {
    return visible(root, ".switch").map((r) => r.textContent?.replace(/\s+/g, " ").trim() ?? "");
}

beforeEach(() => {
    document.body.innerHTML = "";
});

afterEach(() => {
    vi.useRealTimers();
});

/** The row of the waiting list whose name starts with the given text. */
function row(root: ShadowRoot, name: string): HTMLElement | undefined {
    return visible<HTMLElement>(root, ".list .row.unit").find((r) => r.querySelector(".name")?.textContent?.trim().startsWith(name));
}

/** The player's install button pressed, and the card updated after it. */
async function pressPlayer(element: WudQueueCard): Promise<void> {
    row(shadow(element), "player")?.querySelector<HTMLButtonElement>("button.install")?.click();
    await element.updateComplete;
}

function withPlayer(installed: string, latest: string, installing = false): HassEntity[] {
    return sample().map((e) =>
        e.entity_id === "update.media_player"
            ? {
                  ...e,
                  state: installed === latest ? "off" : "on",
                  attributes: { ...e.attributes, installed_version: installed, latest_version: latest, in_progress: installing },
              }
            : e,
    );
}

describe("the waiting updates", () => {
    it("are listed in install order, with old and new version, WUD last", async () => {
        const root = shadow(await card(hass()));
        const rows = [...root.querySelectorAll(".list .row.unit")];
        // The name without the service count that may follow it.
        const own = (row: Element) =>
            [...(row.querySelector(".name")?.childNodes ?? [])]
                .filter((node) => node.nodeType === Node.TEXT_NODE)
                .map((node) => node.textContent?.trim())
                .find(Boolean);
        expect(rows.map(own)).toEqual(["app", "player", "web", "wud"]);
        expect(rows[0].querySelector(".ver")?.textContent?.replace(/\s+/g, " ").trim()).toBe("2.0.0 → 2.1.0");
        expect(root.querySelector(".hd-sub")?.textContent).toBe("4 odottaa päivitystä");
    });

    it("show a row of several services with their count, and a project of several rows as a panel with its up-to-date row thin", async () => {
        const root = shadow(await card(hass()));
        expect(names(root, ".list .row.unit")).toContain("web3 palvelua");
        expect(names(root, ".panel .row.sib")).toEqual(["db"]);
        expect(root.querySelector(".panel .grp-h")?.textContent?.replace(/\s+/g, "")).toBe("media2");
    });

    it("install a row with one call for all its services", async () => {
        const calls: unknown[][] = [];
        const root = shadow(await card(hass(sample(), calls)));
        const web = [...root.querySelectorAll(".list .row.unit")].find((r) => r.textContent?.includes("3 palvelua"));
        (web?.querySelector("button.install") as HTMLButtonElement).click();
        expect(calls).toEqual([["update", "install", {}, { entity_id: ["update.web_site_a", "update.web_site_b", "update.web_site_c"] }]]);
    });

    it("lock the install buttons while something installs", async () => {
        const list = sample().map((e) =>
            e.entity_id === "update.media_player" ? { ...e, attributes: { ...e.attributes, in_progress: true } } : e,
        );
        const root = shadow(await card(hass(list)));
        const buttons = [...root.querySelectorAll<HTMLButtonElement>("button.install")];
        expect(buttons.length).toBe(3);
        expect(buttons.every((b) => b.disabled)).toBe(true);
        expect(root.querySelector(".hd-sub")?.textContent).toBe("Päivitetään player");
        expect(root.querySelector(".hd .hd-icon.running ha-icon")?.getAttribute("icon")).toBe("mdi:sync");
    });
});

/** The sample with every update installed. */
function allCurrent(): HassEntity[] {
    return sample().map((e) =>
        e.state === "on" ? { ...e, state: "off", attributes: { ...e.attributes, latest_version: e.attributes.installed_version } } : e,
    );
}

describe("the up-to-date rows", () => {
    it("open under the waiting ones, which stay, and shut again", async () => {
        const element = await card(hass());
        const root = shadow(element);
        expect(lines(root)).toEqual(["1 ajan tasalla Näytä"]);
        expect(names(root, ".rest")).toEqual([]);
        root.querySelector<HTMLButtonElement>("button.show")!.click();
        await element.updateComplete;
        expect(lines(root)).toEqual(["1 ajan tasalla Piilota"]);
        expect(names(root, ".rest")).toEqual(["cache"]);
        expect(visible(root, ".list .row.unit").length).toBe(4);
        root.querySelector<HTMLButtonElement>("button.show")!.click();
        await element.updateComplete;
        expect(names(root, ".rest")).toEqual([]);
    });

    it.each(["", " "])("puts the status line in the title's place beside the icon when the title is '%s'", async (title) => {
        const root = shadow(await card(hass(allCurrent()), { title }));
        expect(root.querySelector(".hd .hd-title.hd-status")?.textContent).toBe("Kaikki ajan tasalla");
        expect(root.querySelector(".hd .hd-icon")).not.toBeNull();
        expect(root.querySelector(".hd-sub")).toBeNull();
    });

    it.each([
        ["its content, with the most its list takes", undefined, {}, "--wq-list: 256px"],
        ["a height in pixels", undefined, { height: 400 }, "height: 400px"],
        ["its own rows", undefined, { rows: 6 }, "height: 376px"],
        ["grid rows in a sections view", "grid", { grid_options: { rows: 6 } }, "height: 100%"],
        ["its content when the grid rows are automatic", "grid", { grid_options: { rows: "auto" } }, "--wq-list: 256px"],
    ])("sizes itself by %s", async (_name, layout, extra, style) => {
        const root = shadow(await card(hass(), extra, layout));
        expect(root.querySelector<HTMLElement>("ha-card")?.getAttribute("style") ?? "").toBe(style);
    });

    it("puts the header, the status line, the list and the line of those up to date in that order", async () => {
        const root = shadow(await card(hass()));
        const haCard = root.querySelector("ha-card")!;
        expect([...haCard.children].map((child) => child.classList[0])).toEqual(["look-header", "look-sub", "list", "switch"]);
    });

    it("slides until the fold's slide ends", async () => {
        const element = await card(hass());
        const isSliding = () => shadow(element).querySelector("ha-card")!.classList.contains("look-sliding");
        shadow(element).querySelector<HTMLButtonElement>("button.show")!.click();
        await element.updateComplete;
        expect(isSliding()).toBe(true);
        const event = new Event("transitionend", { bubbles: true }) as TransitionEvent;
        Object.defineProperty(event, "propertyName", { value: "grid-template-rows" });
        shadow(element).querySelector(".fold")!.dispatchEvent(event);
        await element.updateComplete;
        expect(isSliding()).toBe(false);
    });

    it("no longer slides when the card comes back after leaving the page mid-slide", async () => {
        const element = await card(hass());
        shadow(element).querySelector<HTMLButtonElement>("button.show")!.click();
        await element.updateComplete;
        expect(shadow(element).querySelector("ha-card")?.classList.contains("look-sliding")).toBe(true);
        element.remove();
        document.body.append(element);
        await element.updateComplete;
        expect(shadow(element).querySelector("ha-card")?.classList.contains("look-sliding")).toBe(false);
    });

    it("fades the bottom edge of a list that runs past it", async () => {
        const element = await card(hass());
        const list = shadow(element).querySelector(".list") as HTMLElement;
        Object.defineProperty(list, "scrollHeight", { value: 600, configurable: true });
        Object.defineProperty(list, "clientHeight", { value: 200, configurable: true });
        element.requestUpdate();
        await element.updateComplete;
        expect(["fade-top", "fade-bottom"].filter((name) => list.classList.contains(name))).toEqual(["fade-bottom"]);
    });
});

describe("while nothing waits", () => {
    it("shows a row for each compose project, and one with several rows opens to them", async () => {
        const element = await card(hass(allCurrent()));
        const root = shadow(element);
        expect(root.querySelector(".hd-sub")?.textContent).toBe("Kaikki ajan tasalla");
        expect(root.querySelectorAll(".body > .group").length).toBe(5);
        const media = root.querySelector<HTMLButtonElement>("button.sum")!;
        expect(media.textContent?.replace(/\s+/g, " ").trim()).toBe("media 2 konttia");
        expect(names(root, ".group .panel")).toEqual([]);
        media.click();
        await element.updateComplete;
        expect(names(root, ".group .panel")).toEqual(["db", "player"]);
        // A project of one row is that row, with its version.
        expect(names(root, ".row.own")).toContain("web3 palvelua");
    });

    it("shows tiles over the line that opens the list, when set to", async () => {
        const element = await card(hass(allCurrent()), { when_quiet: "tiles" });
        const root = shadow(element);
        const texts = (selector: string) => [...root.querySelectorAll(selector)].map((e) => e.textContent?.trim());
        expect(texts(".tile-name")).toEqual(["Kontteja", "Compose-projekteja", "Ei käynnissä", "Vanhin image"]);
        expect(texts(".tile-value").slice(2)).toEqual(["0", "–"]);
        expect(lines(root)).toEqual(["6 ajan tasalla Näytä"]);
        expect(names(root, ".rest")).toEqual([]);
        root.querySelector<HTMLButtonElement>("button.show")!.click();
        await element.updateComplete;
        expect(names(root, ".rest").length).toBe(6);
    });

    it("shows only the line that opens the list, when set to", async () => {
        const root = shadow(await card(hass(allCurrent()), { when_quiet: "line" }));
        expect(root.querySelector(".tiles")).toBeNull();
        expect(root.querySelector(".group")).toBeNull();
        expect(lines(root)).toEqual(["6 ajan tasalla Näytä"]);
    });

    it("marks a container that isn't running on its row and in the header", async () => {
        const list = allCurrent().map((e) =>
            e.entity_id === "update.cache" ? { ...e, attributes: { ...e.attributes, status: "exited" } } : e,
        );
        const root = shadow(await card(hass(list)));
        expect(root.querySelector(".hd-sub")?.textContent).toBe("1 kontti ei käynnissä");
        expect(root.querySelector(".hd .hd-icon.stopped")).not.toBeNull();
        const cache = [...root.querySelectorAll(".row.own")].find((r) => r.querySelector(".name")?.textContent?.trim().startsWith("cache"));
        expect(cache?.querySelector(".pill.stopped")?.textContent).toBe("Ei käynnissä");
        expect(root.querySelectorAll(".pill.stopped").length).toBe(1);
    });

    it("counts those not running on their project's row, and warns of them on their tile", async () => {
        const list = allCurrent().map((e) =>
            e.entity_id === "update.media_db" ? { ...e, attributes: { ...e.attributes, status: "exited" } } : e,
        );
        const groups = shadow(await card(hass(list)));
        expect(groups.querySelector("button.sum .away")?.textContent).toBe("1 kontti ei käynnissä");
        const tiles = shadow(await card(hass(list), { when_quiet: "tiles" }));
        expect(tiles.querySelector(".tile.warns .tile-value")?.textContent).toBe("1");
    });

    it("lets an update that waits come before a container that isn't running, in the header", async () => {
        const list = sample().map((e) =>
            e.entity_id === "update.cache" ? { ...e, attributes: { ...e.attributes, status: "exited" } } : e,
        );
        const root = shadow(await card(hass(list)));
        expect(root.querySelector(".hd .hd-icon.pending")).not.toBeNull();
        expect(root.querySelector(".hd-sub")?.textContent).toBe("4 odottaa päivitystä");
    });

    it.each([
        ["in days under two months", "2026-11-01T00:00:00Z", "30 pv"],
        ["in months under two years", "2026-01-01T00:00:00Z", "11 kk"],
        ["in years from there on", "2023-12-01T00:00:00Z", "3 v"],
    ])("tells the oldest image's age %s, with its name, and passes one with no real date", async (_name, created, age) => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-01T00:00:00Z"));
        const list = [
            entity("update.cache", { image: "library/redis", installed: "8.0.1", service: "cache", created }),
            entity("update.proxy", { image: "library/caddy", installed: "2.10.0", service: "proxy", created: "1970-01-01T00:00:00Z" }),
            entity("update.fresh", { image: "library/nginx", installed: "1.29.0", service: "fresh", created: "2026-11-30T00:00:00Z" }),
        ];
        const root = shadow(await card(hass(list), { when_quiet: "tiles" }));
        const tile = [...root.querySelectorAll(".tile")].at(-1);
        expect(tile?.querySelector(".tile-name")?.textContent).toBe("Vanhin image");
        expect([...tile!.querySelectorAll(".tile-line")].map((line) => line.textContent)).toEqual(["cache", age]);
        expect(tile?.querySelector(".tile-line")?.getAttribute("title")).toBe("cache");
        vi.useRealTimers();
    });
});

/** What the card says of its problems: the words of each message, and the IDs behind its info button. */
function messages(root: ShadowRoot): { icon?: string | null; text?: string | null; ids: (string | null)[] }[] {
    return [...root.querySelectorAll(".look-message")].map((message) => ({
        icon: message.querySelector("ha-icon")?.getAttribute("icon"),
        text: message.querySelector(".look-message-words")?.textContent,
        ids: [...message.querySelectorAll(".look-ids > div")].map((id) => id.textContent),
    }));
}

/** The sample with MQTT's broker out of reach, which takes every attribute away too. */
function brokerless(): HomeAssistant {
    const list = sample().map((e) => ({ ...e, state: "unavailable", attributes: {} }));
    const state = hass(list);
    return {
        ...state,
        entities: Object.fromEntries(list.map((e) => [e.entity_id, { entity_id: e.entity_id, platform: "mqtt" }])),
    };
}

describe("with no containers to show", () => {
    const NOT_FOUND = { icon: "mdi:help-circle-outline", text: "What's Up Dockerin päivitysentiteettejä ei löydy" };
    const AWAY = { icon: "mdi:cloud-off-outline", text: "What's Up Dockerin tiedot eivät ole juuri nyt saatavilla", ids: [] };

    it.each(["full", "line"] as const)("says that none were found, with the IDs of those listed, as %s", async (layout) => {
        expect(messages(shadow(await card(hass([]), { layout })))).toEqual([{ ...NOT_FOUND, ids: [] }]);
        const listed = await card(hass([]), { layout, entities: ["update.gone", "update.left_out"], exclude: ["update.left_out"] });
        expect(messages(shadow(listed))).toEqual([{ ...NOT_FOUND, ids: ["update.gone"] }]);
    });

    it.each(["full", "line"] as const)("says that their data is away while MQTT is, found or listed, as %s", async (layout) => {
        expect(messages(shadow(await card(brokerless(), { layout })))).toEqual([AWAY]);
        expect(messages(shadow(await card(brokerless(), { layout, entities: ["update.media_db"] })))).toEqual([AWAY]);
    });

    it("keeps the icon and the title of the header, and nothing else", async () => {
        const root = shadow(await card(hass([])));
        expect(root.querySelector(".look-title")?.textContent).toBe("Docker-kontit");
        expect(root.querySelector(".hd-icon ha-icon")?.getAttribute("icon")).toBe("mdi:docker");
        expect(root.querySelector(".hd-sub")).toBeNull();
        expect(shadow(await card(hass([]), { title: " ", icon_mode: "custom" })).querySelector(".look-header")).toBeNull();
    });

    it("shows the containers once MQTT is back", async () => {
        const element = await card(brokerless());
        element.hass = hass();
        await element.updateComplete;
        expect(messages(shadow(element))).toEqual([]);
        expect(row(shadow(element), "player")).toBeDefined();
    });
});

describe("listed containers without a row", () => {
    const listed = ["update.media_player", "update.gone", "update.lost", "update.cache"];
    const state = () => {
        const all = hass();
        return {
            ...all,
            states: { ...all.states, "update.cache": { ...all.states["update.cache"]!, state: "unavailable", attributes: {} } },
        };
    };

    it("are counted over the rows, each kind on a line of its own with its IDs", async () => {
        const element = await card(state(), { entities: listed });
        expect(messages(shadow(element))).toEqual([
            { icon: "mdi:help-circle-outline", text: "2 konttia ei löydy", ids: ["update.gone", "update.lost"] },
            { icon: "mdi:cloud-off-outline", text: "Kontin tiedot eivät ole juuri nyt saatavilla", ids: ["update.cache"] },
        ]);
        expect(row(shadow(element), "player")).toBeDefined();
        // One that turns up gets its row at once.
        const now = hass();
        element.hass = {
            ...now,
            states: { ...now.states, "update.lost": { ...now.states["update.media_db"]!, entity_id: "update.lost" } },
        };
        await element.updateComplete;
        expect(messages(shadow(element)).map(({ text }) => text)).toEqual(["Konttia ei löydy"]);
    });

    it("are counts with their IDs as a tooltip on the line", async () => {
        const root = shadow(await card(state(), { entities: listed, layout: "line" }));
        const titles = [...root.querySelectorAll(".look-line [title]")].map((part) => part.getAttribute("title"));
        expect(titles).toContain("update.gone, update.lost");
        expect(titles).toContain("update.cache");
    });
});

describe("the icon", () => {
    const icon = async (config: Partial<WudQueueCardConfig>) => {
        const disc = shadow(await card(hass(), config)).querySelector(".hd-icon");
        return disc && [disc.querySelector("ha-icon")!.getAttribute("icon"), disc.classList.contains("pending")];
    };

    it.each(["full", "line"] as const)(
        "is the state's or the user's own, coloured by the state unless told not to, as %s",
        async (layout) => {
            expect(await icon({ layout })).toEqual(["mdi:arrow-up-circle-outline", true]);
            expect(await icon({ layout, icon_color: false })).toEqual(["mdi:arrow-up-circle-outline", false]);
            expect(await icon({ layout, icon: "mdi:chip" })).toEqual(["mdi:chip", true]);
            expect(await icon({ layout, icon: "mdi:chip", icon_mode: "auto" })).toEqual(["mdi:arrow-up-circle-outline", true]);
            expect(await icon({ layout, icon_mode: "custom" })).toBeNull();
        },
    );

    it("refuses an unknown icon_mode and an icon_color that isn't true or false", () => {
        const element = document.createElement("wud-queue-card") as WudQueueCard;
        expect(() => element.setConfig({ type: "custom:wud-queue-card", icon_mode: "state" } as never)).toThrow(/icon_mode/);
        expect(() => element.setConfig({ type: "custom:wud-queue-card", icon_color: "no" } as never)).toThrow(/icon_color/);
    });

    it("has its picker in the editor while custom and its colour while there is one, and the defaults stay out of the YAML", async () => {
        const editor = document.createElement("wud-queue-card-editor") as HTMLElement & {
            hass: HomeAssistant;
            setConfig(config: WudQueueCardConfig): void;
            updateComplete: Promise<boolean>;
        };
        editor.hass = hass();
        editor.setConfig({ type: "custom:wud-queue-card" });
        let sent: WudQueueCardConfig | undefined;
        editor.addEventListener("config-changed", (event) => {
            sent = (event as CustomEvent<{ config: WudQueueCardConfig }>).detail.config;
            editor.setConfig(sent);
        });
        document.body.append(editor);
        await editor.updateComplete;
        const form = editor.shadowRoot!.querySelector("ha-form") as unknown as HTMLElement & { schema: { name: string }[]; data: object };
        const fields = () => form.schema.map((entry) => entry.name).filter((name) => name.startsWith("icon"));
        const set = async (value: object) => {
            form.dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...form.data, ...value } } }));
            await editor.updateComplete;
            return sent;
        };
        expect(fields()).toEqual(["icon_mode", "icon_color"]);
        expect(await set({ icon_mode: "custom" })).toEqual({ type: "custom:wud-queue-card", icon_mode: "custom" });
        expect(fields()).toEqual(["icon_mode", "icon"]);
        expect(await set({ icon: "mdi:chip" })).toEqual({ type: "custom:wud-queue-card", icon_mode: "custom", icon: "mdi:chip" });
        expect(fields()).toEqual(["icon_mode", "icon", "icon_color"]);
        expect(await set({ icon_mode: "auto", icon_color: false })).toEqual({ type: "custom:wud-queue-card", icon_color: false });
    });
});

describe("installs over time", () => {
    it("fail when WUD never starts, and can be tried again", async () => {
        vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
        const calls: unknown[][] = [];
        const element = await card(hass(sample(), calls));
        await pressPlayer(element);
        expect(row(shadow(element), "player")?.querySelector(".pill")?.textContent).toBe("Päivitetään");

        vi.advanceTimersByTime(START_TIMEOUT + 5000);
        await element.updateComplete;
        const failed = row(shadow(element), "player");
        expect(failed?.querySelector(".ico")?.classList.contains("failed")).toBe(true);
        expect(shadow(element).querySelector(".errline")?.textContent).toContain("ei aloittanut päivitystä");

        failed?.querySelector<HTMLButtonElement>("button.install")?.click();
        await element.updateComplete;
        expect(calls.length).toBe(2);
        expect(row(shadow(element), "player")?.querySelector(".pill")?.textContent).toBe("Päivitetään");
    });

    it("catch up on the clock when the card comes back to the page", async () => {
        vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
        const element = await card(hass());
        await pressPlayer(element);
        element.remove();
        vi.setSystemTime(Date.now() + START_TIMEOUT + 5000);
        document.body.append(element);
        await element.updateComplete;
        expect(row(shadow(element), "player")?.querySelector(".ico")?.classList.contains("failed")).toBe(true);
    });

    it("show Home Assistant's error when it refuses the install", async () => {
        const state = hass();
        state.callService = async () => {
            throw new Error("Action update.install not found");
        };
        const element = await card(state);
        await pressPlayer(element);
        await new Promise((resolve) => setTimeout(resolve));
        await element.updateComplete;
        expect(shadow(element).querySelector(".errline")?.textContent).toContain("Action update.install not found");
    });

    it("drop a refusal once the row has been installed some other way", async () => {
        const state = hass();
        state.callService = async () => {
            throw new Error("Update is already in progress");
        };
        const element = await card(state);
        await pressPlayer(element);
        await new Promise((resolve) => setTimeout(resolve));
        await element.updateComplete;
        element.hass = hass(withPlayer("1.5.0", "1.5.0"));
        await element.updateComplete;
        expect(row(shadow(element), "player")?.querySelector(".pill")?.textContent).toBe("Päivitetty");
        expect(shadow(element).querySelector(".errline")).toBeNull();
    });

    it("show a finished row as updated, then as waiting again when an even newer version comes out", async () => {
        const element = await card(hass());
        await pressPlayer(element);
        element.hass = hass(withPlayer("1.5.0", "1.5.0"));
        await element.updateComplete;
        expect(row(shadow(element), "player")?.querySelector(".pill")?.textContent).toBe("Päivitetty");

        element.hass = hass(withPlayer("1.5.0", "1.6.0"));
        await element.updateComplete;
        const again = row(shadow(element), "player");
        expect(again?.querySelector(".ver")?.textContent?.replace(/\s+/g, " ").trim()).toBe("1.5.0 → 1.6.0");
        expect(again?.querySelector("button.install")).not.toBeNull();
    });

    it("forget a finished row after a while", async () => {
        vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
        const element = await card(hass());
        await pressPlayer(element);
        element.hass = hass(withPlayer("1.5.0", "1.5.0"));
        await element.updateComplete;
        expect(row(shadow(element), "player")).toBeDefined();
        vi.advanceTimersByTime(DONE_KEEP + 10_000);
        await element.updateComplete;
        expect(row(shadow(element), "player")).toBeUndefined();
    });
});

describe("while WUD recreates a container", () => {
    it("keeps the row and its install while the entity is briefly unusable", async () => {
        const element = await card(hass());
        await pressPlayer(element);
        element.hass = hass(
            sample().map((e) => (e.entity_id === "update.media_player" ? { ...e, state: "unavailable", attributes: {} } : e)),
        );
        await element.updateComplete;
        expect(row(shadow(element), "player")?.querySelector(".pill")?.textContent).toBe("Päivitetään");

        element.hass = hass(withPlayer("1.5.0", "1.5.0"));
        await element.updateComplete;
        expect(row(shadow(element), "player")?.querySelector(".pill")?.textContent).toBe("Päivitetty");
    });
});

describe("the configuration", () => {
    it("takes one entity written without a list", async () => {
        const root = shadow(await card(hass(), { exclude: "update.media_player" as unknown as string[] }));
        expect(row(root, "player")).toBeUndefined();
    });

    it("opens a row from the keyboard", async () => {
        const element = await card(hass());
        const opened: unknown[] = [];
        element.addEventListener("hass-more-info", (event) => opened.push((event as CustomEvent).detail));
        row(shadow(element), "player")?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        expect(opened).toEqual([{ entityId: "update.media_player" }]);
    });

    it("refuses a value of the wrong kind where it would otherwise pass for another", () => {
        const element = document.createElement("wud-queue-card") as WudQueueCard;
        const config = (extra: Record<string, unknown>) => ({ type: "custom:wud-queue-card", ...extra }) as never;
        expect(() => element.setConfig(config({ hide_scrollbar: "false" }))).toThrow();
        expect(() => element.setConfig(config({ title: 5 }))).toThrow();
        expect(() => element.setConfig(config({ hide_scrollbar: true, title: "" }))).not.toThrow();
    });

    it("keeps an empty title when the editor changes something else, as it is how the card has none", async () => {
        await import("../src/editor");
        const editor = document.createElement("wud-queue-card-editor") as HTMLElement & {
            hass?: HomeAssistant;
            setConfig(config: unknown): void;
        };
        editor.hass = hass(sample());
        editor.setConfig({ type: "custom:wud-queue-card", title: "" });
        document.body.append(editor);
        await (editor as unknown as { updateComplete: Promise<boolean> }).updateComplete;
        const changed: { title?: string; when_quiet?: string }[] = [];
        editor.addEventListener("config-changed", (event) => changed.push((event as CustomEvent).detail.config));
        const form = editor.shadowRoot!.querySelector("ha-form")!;
        form.dispatchEvent(
            new CustomEvent("value-changed", { detail: { value: { type: "custom:wud-queue-card", title: "", when_quiet: "line" } } }),
        );
        expect(changed).toEqual([{ type: "custom:wud-queue-card", title: "", when_quiet: "line" }]);
        editor.remove();
    });

    it("refuses the options it no longer has, by name, and a height or rows under its least", () => {
        const element = document.createElement("wud-queue-card") as WudQueueCard;
        const config = (extra: Record<string, unknown>) => ({ type: "custom:wud-queue-card", ...extra }) as never;
        expect(() => element.setConfig(config({ height_mode: "max", max_height: 300 }))).toThrow(/height_mode, max_height/);
        expect(() => element.setConfig(config({ height: 100 }))).toThrow(/^Invalid height\. .* 312\.$/);
        expect(() => element.setConfig(config({ rows: 2 }))).toThrow(/^Invalid rows\. .* 5\.$/);
        expect(() => element.setConfig(config({ when_quiet: "check" }))).toThrow(/^Invalid when_quiet\./);
        // Left empty in YAML, each is unset.
        expect(() => element.setConfig(config({ rows: null, height: null, list_rows: null }))).not.toThrow();
    });
});

describe("with the WUD Queue integration", () => {
    function withQueue(state: HomeAssistant, queue: Partial<Queue> & Pick<Queue, "items">): HomeAssistant {
        const id = "sensor.wud_queue";
        return {
            ...state,
            states: {
                ...state.states,
                [id]: {
                    entity_id: id,
                    state: queue.state ?? "idle",
                    last_changed: "2026-10-13T08:00:00Z",
                    attributes: { items: queue.items, stopping: queue.stopping ?? false },
                },
            },
            entities: { ...state.entities, [id]: { entity_id: id, platform: "wud_queue" } },
        };
    }

    function item(name: string, status: QueueItem["status"], ids: string[], extra: Partial<QueueItem> = {}): QueueItem {
        return {
            name,
            status,
            reason: null,
            error: null,
            entities: ids.map((id) => ({ entity_id: id, from: "1", to: "2", status })),
            ...extra,
        };
    }

    function action(root: ShadowRoot): HTMLButtonElement | null {
        return root.querySelector<HTMLButtonElement>("button.action");
    }

    it("queues a row, and the whole list from the header", async () => {
        const calls: unknown[][] = [];
        const element = await card(withQueue(hass(sample(), calls), { items: [] }));
        const root = shadow(element);
        row(root, "player")?.querySelector<HTMLButtonElement>("button.install")?.click();
        expect(calls[0]).toEqual(["wud_queue", "enqueue", { entity_id: ["update.media_player"] }]);

        expect(action(root)?.textContent?.trim()).toBe("Päivitä kaikki");
        action(root)?.click();
        expect(calls[1][1]).toBe("enqueue");
        expect((calls[1][2] as { entity_id: string[] }).entity_id).toEqual([
            "update.alpha_app",
            "update.media_player",
            "update.web_site_a",
            "update.web_site_b",
            "update.web_site_c",
            "update.wud_wud",
        ]);
    });

    it("shows a row updated by hand with no install button, and leaves it out of Update all", async () => {
        const calls: unknown[][] = [];
        const element = await card(withQueue(hass(sample(), calls), { items: [] }), { manual: ["update.media_player"] });
        const root = shadow(element);
        const player = row(root, "player");
        expect(player?.querySelector("button.install")).toBeNull();
        expect(player?.querySelector(".pill.manual")?.textContent?.trim()).toBe("Käsin");
        expect(player?.querySelector(".ver")?.textContent?.replace(/\s+/g, " ").trim()).not.toBe("");

        action(root)?.click();
        expect((calls[0][2] as { entity_id: string[] }).entity_id).not.toContain("update.media_player");
        expect((calls[0][2] as { entity_id: string[] }).entity_id).toContain("update.alpha_app");
    });

    it("keeps a failed row updated by hand failed, with no install button to try it again", async () => {
        const queue = { state: "failed" as const, items: [item("player", "failed", ["update.media_player"], { reason: "version" })] };
        const element = await card(withQueue(hass(sample()), queue), { manual: ["update.media_player"] });
        const player = row(shadow(element), "player");
        expect(player?.querySelector(".pill.failed")).not.toBeNull();
        expect(player?.querySelector("button.install")).toBeNull();
    });

    it("offers no Update all when only rows updated by hand are waiting", async () => {
        const state = sample();
        const ids = state.map((e) => e.entity_id);
        const element = await card(withQueue(hass(state), { items: [] }), { manual: ids });
        const root = shadow(element);
        expect(action(root)).toBeNull();
        expect(root.querySelectorAll("button.install")).toHaveLength(0);
    });

    it("shows the queue's statuses, keeps the buttons usable and stops the run", async () => {
        const calls: unknown[][] = [];
        const queue = {
            state: "running" as const,
            items: [
                item("app", "done", ["update.alpha_app"]),
                item("player", "running", ["update.media_player"]),
                item("wud", "queued", ["update.wud_wud"]),
            ],
        };
        const root = shadow(await card(withQueue(hass(sample(), calls), queue)));
        expect(row(root, "player")?.querySelector(".pill")?.textContent).toBe("Päivitetään");
        expect(row(root, "wud")?.querySelector(".pill")?.textContent).toBe("Jonossa");
        expect(row(root, "app")?.querySelector(".pill")?.textContent).toBe("Päivitetty");
        expect(row(root, "web")?.querySelector<HTMLButtonElement>("button.install")?.disabled).toBe(false);
        expect([...root.querySelectorAll(".seg")].map((s) => s.className)).toEqual(["seg done", "seg running", "seg queued"]);

        expect(action(root)?.textContent?.trim()).toBe("Pysäytä jono");
        action(root)?.click();
        expect(calls).toEqual([["wud_queue", "stop", {}]]);
    });

    it("offers to clear a finished run when nothing else is waiting", async () => {
        const calls: unknown[][] = [];
        const done = sample().map((e) =>
            e.state === "on" ? { ...e, state: "off", attributes: { ...e.attributes, installed_version: e.attributes.latest_version } } : e,
        );
        const root = shadow(await card(withQueue(hass(done, calls), { items: [item("player", "done", ["update.media_player"])] })));
        expect(row(root, "player")?.querySelector(".pill")?.textContent).toBe("Päivitetty");
        expect(action(root)?.textContent?.trim()).toBe("Kuittaa");
        action(root)?.click();
        expect(calls).toEqual([["wud_queue", "clear", {}]]);
    });

    it("redraws when only the queue has changed", async () => {
        const element = await card(withQueue(hass(), { state: "running", items: [item("player", "running", ["update.media_player"])] }));
        const done = withQueue(hass(withPlayer("1.5.0", "1.5.0")), { items: [item("player", "done", ["update.media_player"])] });
        element.hass = done;
        await element.updateComplete;
        expect(row(shadow(element), "player")?.querySelector(".pill")?.textContent).toBe("Päivitetty");
        // The queue cleared, and nothing else changed.
        element.hass = {
            ...done,
            states: { ...done.states, "sensor.wud_queue": { ...done.states["sensor.wud_queue"]!, attributes: { items: [] } } },
        };
        await element.updateComplete;
        expect(row(shadow(element), "player")).toBeUndefined();
    });

    it("leaves a refused queuing to Home Assistant's notice, and the row to what the queue says", async () => {
        const state = withQueue(hass(), {
            state: "failed",
            items: [item("player", "failed", ["update.media_player"], { reason: "version" })],
        });
        state.callService = async () => {
            throw new Error("The queue is stopping");
        };
        const element = await card(state);
        row(shadow(element), "player")?.querySelector<HTMLButtonElement>("button.install")?.click();
        await new Promise((resolve) => setTimeout(resolve));
        await element.updateComplete;
        const error = shadow(element).querySelector(".errline")?.textContent ?? "";
        expect(error).not.toContain("The queue is stopping");
        expect(error).toContain("yhä versiossa 1.4.0");
    });

    it("locks the row buttons until Home Assistant has answered a queuing, so a double click sends one", async () => {
        const calls: unknown[][] = [];
        let answer: () => void = () => undefined;
        const state = withQueue(hass(), { items: [] });
        state.callService = (...args: unknown[]) => {
            calls.push(args);
            return new Promise<undefined>((resolve) => (answer = () => resolve(undefined)));
        };
        const element = await card(state);
        await pressPlayer(element);
        await pressPlayer(element);
        expect(calls).toHaveLength(1);
        expect(row(shadow(element), "app")?.querySelector<HTMLButtonElement>("button.install")?.disabled).toBe(true);
        answer();
        await new Promise((resolve) => setTimeout(resolve));
        await element.updateComplete;
        expect(row(shadow(element), "app")?.querySelector<HTMLButtonElement>("button.install")?.disabled).toBe(false);
    });

    it("installs nothing while the queue's sensor is away, rather than going around the queue", async () => {
        const state = withQueue(hass(sample()), { items: [] });
        state.states["sensor.wud_queue"] = { entity_id: "sensor.wud_queue", state: "unavailable", last_changed: "", attributes: {} };
        const element = await card(state);
        expect(row(shadow(element), "player")?.querySelector<HTMLButtonElement>("button.install")?.disabled).toBe(true);
        expect(action(shadow(element))).toBeNull();
    });

    it("shows a failed row as updated once it has its version, and offers to clear a run with nothing left to retry", async () => {
        const calls: unknown[][] = [];
        const updated = sample().map((e) =>
            e.entity_id === "update.media_player"
                ? entity("update.media_player", { stack: "media", service: "player", image: "example/player", installed: "1.5.0" })
                : e,
        );
        const failed = item("player", "failed", ["update.media_player"], {
            reason: "version",
            entities: [{ entity_id: "update.media_player", from: "1.4.0", to: "1.5.0", status: "failed" }],
        });
        const root = shadow(await card(withQueue(hass(updated, calls), { state: "failed", items: [failed] })));
        expect(row(root, "player")?.querySelector(".pill")?.textContent).toBe("Päivitetty");
        expect(root.querySelector(".errline")).toBeNull();
        expect(action(root)?.textContent?.trim()).toBe("Kuittaa");
        action(root)?.click();
        expect(calls).toEqual([["wud_queue", "clear", {}]]);
    });

    it("locks the row buttons while the queue stops", async () => {
        const root = shadow(
            await card(withQueue(hass(), { state: "running", stopping: true, items: [item("app", "running", ["update.alpha_app"])] })),
        );
        expect(row(root, "player")?.querySelector<HTMLButtonElement>("button.install")?.disabled).toBe(true);
        expect(action(root)?.textContent?.trim()).toBe("Pysähtyy");
    });

    it("disables its button until Home Assistant has answered", async () => {
        let answer: () => void = () => undefined;
        const state = withQueue(hass(), { items: [] });
        state.callService = () => new Promise<undefined>((resolve) => (answer = () => resolve(undefined)));
        const element = await card(state);
        action(shadow(element))?.click();
        await element.updateComplete;
        expect(action(shadow(element))?.disabled).toBe(true);
        answer();
        await new Promise((resolve) => setTimeout(resolve));
        await element.updateComplete;
        expect(action(shadow(element))?.disabled).toBe(false);
    });

    // The containers after the failed one in its item are not_run, or queued from an older wud_queue. The row goes by the item.
    it.each(["not_run", "queued"] as const)("shows a group failed with the rest of its containers %s", async (rest) => {
        const ids = ["update.web_site_a", "update.web_site_b", "update.web_site_c"];
        const failed = item("node", "failed", ids, {
            reason: "version",
            entities: ids.map((id, i) => ({ entity_id: id, from: "26.1.0", to: "26.2.0", status: i === 0 ? "failed" : rest })),
        });
        const root = shadow(await card(withQueue(hass(sample()), { state: "failed", items: [failed] })));
        expect(row(root, "web")?.querySelector(".ico")?.classList.contains("failed")).toBe(true);
        expect(row(root, "web")?.querySelector("button.install")).not.toBeNull();
        expect(root.querySelector(".errline")).not.toBeNull();
        expect(action(root)?.textContent?.trim()).toBe("Yritä uudelleen");
    });

    it("shows a failure with its reason, and offers a retry", async () => {
        const calls: unknown[][] = [];
        const queue = {
            state: "failed" as const,
            items: [item("player", "failed", ["update.media_player"], { reason: "timeout" }), item("wud", "not_run", ["update.wud_wud"])],
        };
        const root = shadow(await card(withQueue(hass(sample(), calls), queue)));
        expect(root.querySelector(".hd-sub")?.textContent).toBe("player ei päivittynyt");
        expect(root.querySelector(".hd .hd-icon.failed ha-icon")?.getAttribute("icon")).toBe("mdi:alert-circle-outline");
        expect(root.querySelector(".errline")?.textContent).toContain("puolessa tunnissa");
        expect(row(root, "wud")?.querySelector("button.install")).not.toBeNull();
        expect(action(root)?.textContent?.trim()).toBe("Yritä uudelleen");
        action(root)?.click();
        expect(calls).toEqual([["wud_queue", "retry", {}]]);
    });

    it("gives no cause for a failure that came without one", async () => {
        const queue = { state: "failed" as const, items: [item("player", "failed", ["update.media_player"])] };
        const root = shadow(await card(withQueue(hass(sample()), queue)));
        expect(row(root, "player")?.querySelector(".pill.failed")).not.toBeNull();
        expect(root.querySelector(".errline")).toBeNull();
    });

    describe("in the line layout", () => {
        const say = async (state: HomeAssistant, config: Partial<WudQueueCardConfig> = {}) => {
            const root = shadow(await card(state, { layout: "line", ...config }));
            const text = (selector: string) => root.querySelector(selector)?.textContent?.replace(/\s+/g, " ").trim() ?? null;
            return [text(".look-line-main"), text(".look-rest-long"), text(".action")];
        };

        it("says what waits, and which, with Update all", async () => {
            expect(await say(withQueue(hass(), { items: [] }))).toEqual(["4 odottaa", "app, player, web, wud", "Päivitä kaikki"]);
        });

        it("says what is being updated and how far the queue is, with the button that stops it", async () => {
            const items = [
                item("player", "running", ["update.media_player"]),
                item("alpha", "queued", ["update.alpha_app"]),
                item("web", "queued", ["update.web_site_a"]),
            ];
            expect(await say(withQueue(hass(), { state: "running", items }))).toEqual([
                "Päivitetään player",
                "1/3 · 2 jonossa",
                "Pysäytä jono",
            ]);
        });

        it("says what failed and what the run left, with Retry", async () => {
            const items = [
                item("player", "failed", ["update.media_player"]),
                item("alpha", "not_run", ["update.alpha_app"]),
                item("web", "not_run", ["update.web_site_a"]),
            ];
            expect(await say(withQueue(hass(), { state: "failed", items }))).toEqual([
                "player ei päivittynyt",
                "2 ei ajettu",
                "Yritä uudelleen",
            ]);
        });

        it("says how many were updated once the run is done, with Clear", async () => {
            const items = [item("player", "done", ["update.media_player"]), item("alpha", "done", ["update.alpha_app"])];
            expect(await say(withQueue(hass(quiet()), { items }))).toEqual(["2 päivitetty", "Kaikki ajan tasalla", "Kuittaa"]);
        });

        it("says that the queue is stopped, with what waits", async () => {
            expect(await say(withQueue(hass(), { state: "stopped", items: [] }))).toEqual([
                "Jono pysäytetty",
                "app, player, web, wud",
                "Päivitä kaikki",
            ]);
        });

        it("adds what isn't running after what waits", async () => {
            const state = hass(
                sample().map((e) => (e.entity_id === "update.media_db" ? { ...e, attributes: { ...e.attributes, status: "exited" } } : e)),
            );
            expect(await say(withQueue(state, { items: [] }))).toEqual([
                "4 odottaa",
                "app, player, web, wud · 1 kontti ei käynnissä",
                "Päivitä kaikki",
            ]);
        });

        it("hides the queue's button on a full read-only card too", async () => {
            expect(shadow(await card(withQueue(hass(), { items: [] }), { read_only: true })).querySelector(".action")).toBeNull();
        });

        it("has no button when read only", async () => {
            expect(await say(withQueue(hass(), { items: [] }), { read_only: true })).toEqual(["4 odottaa", "app, player, web, wud", null]);
        });
    });
});

/** Every container up to date. */
function quiet() {
    return sample().map((e) => ({ ...e, state: "off", attributes: { ...e.attributes, latest_version: e.attributes.installed_version } }));
}

describe("the line layout", () => {
    it("is one row, at least six columns wide", async () => {
        const element = await card(hass(), { layout: "line" });
        expect(element.getGridOptions()).toEqual({ columns: 12, min_columns: 6, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 });
        expect(element.getCardSize()).toBe(2);
        expect(shadow(element).querySelector(".look-title")).toBeNull();
    });

    it("says all is up to date, with how many containers there are and in how many projects", async () => {
        const root = shadow(await card(hass(quiet()), { layout: "line" }));
        expect(root.querySelector(".look-line-main")?.textContent?.trim()).toBe("Kaikki ajan tasalla");
        expect(root.querySelector(".look-rest-long")?.textContent?.replace(/\s+/g, " ").trim()).toBe("8 konttia · 4 projektia");
        expect(root.querySelector(".hd-icon.current")).not.toBeNull();
    });

    it("names what isn't running while nothing waits", async () => {
        const state = quiet().map((e) =>
            e.entity_id === "update.media_db" ? { ...e, attributes: { ...e.attributes, status: "exited" } } : e,
        );
        const root = shadow(await card(hass(state), { layout: "line" }));
        expect(root.querySelector(".look-line-main")?.textContent?.trim()).toBe("1 kontti ei käynnissä");
        expect(root.querySelector(".look-rest-long")?.textContent?.trim()).toBe("db");
        expect(root.querySelector(".hd-icon.stopped")).not.toBeNull();
    });

    it("says what is being updated without the integration", async () => {
        const root = shadow(await card(hass(withPlayer("1.4.0", "1.5.0", true)), { layout: "line" }));
        expect(root.querySelector(".look-line-main")?.textContent?.trim()).toBe("Päivitetään player");
        expect(root.querySelector(".hd-icon.running")).not.toBeNull();
    });

    it("refuses an unknown layout and a read_only that isn't true or false", () => {
        const element = document.createElement("wud-queue-card") as WudQueueCard;
        expect(() => element.setConfig({ type: "custom:wud-queue-card", layout: "compact" } as never)).toThrow(/layout/);
        expect(() => element.setConfig({ type: "custom:wud-queue-card", read_only: "yes" } as never)).toThrow(/read_only/);
    });

    it("leaves the title, when_quiet and list_rows out of the editor, and the defaults out of the YAML", async () => {
        const editor = document.createElement("wud-queue-card-editor") as HTMLElement & {
            hass: HomeAssistant;
            setConfig(config: WudQueueCardConfig): void;
            updateComplete: Promise<boolean>;
        };
        editor.hass = hass();
        editor.setConfig({ type: "custom:wud-queue-card", layout: "line" });
        document.body.append(editor);
        await editor.updateComplete;
        const form = editor.shadowRoot?.querySelector("ha-form") as unknown as { schema: { name: string }[] };
        const fields = form.schema.map((entry) => entry.name);
        expect(fields).toContain("read_only");
        expect(fields).not.toContain("title");
        expect(fields).not.toContain("when_quiet");
        expect(fields).not.toContain("list_rows");

        const changed: unknown[] = [];
        editor.addEventListener("config-changed", (event) => changed.push((event as CustomEvent).detail.config));
        (editor.shadowRoot?.querySelector("ha-form") as HTMLElement).dispatchEvent(
            new CustomEvent("value-changed", { detail: { value: { type: "custom:wud-queue-card", layout: "full", read_only: false } } }),
        );
        expect(changed).toEqual([{ type: "custom:wud-queue-card" }]);
    });
});

describe("read_only", () => {
    it("hides each row's install button and the Show button, while the rows are still listed", async () => {
        const plain = shadow(await card(hass()));
        expect(plain.querySelector("button.install")).not.toBeNull();
        expect(plain.querySelector("button.show")).not.toBeNull();
        const root = shadow(await card(hass(), { read_only: true }));
        expect(root.querySelector("button.install")).toBeNull();
        expect(root.querySelector("button.show")).toBeNull();
        expect(row(root, "player")).toBeDefined();
    });
});
