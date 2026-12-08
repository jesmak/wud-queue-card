/**
 * The card's visual editor: the layout, the title, which updates are shown (a WUD device, a list of update entities,
 * or every WUD update), the ones left out, what the card shows while nothing waits, the list's greatest height and read
 * only. The line leaves out the title, what it shows while nothing waits and the list's height. The card's height in rows, for a view with no layout tab, and hiding the scrollbar are set in YAML only.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { wudEntities } from "./containers";
import type { HomeAssistant } from "./hass";
import { DEFAULT_LIST_ROWS, heightStyle } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { LAYOUTS, WHEN_QUIET } from "./types";
import type { WudQueueCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

function schema(hass: HomeAssistant, config: WudQueueCardConfig, text: (key: string) => string) {
    const entities = wudEntities(hass);
    // The line has no title, and while nothing waits it says so in words, whatever when_quiet says.
    const line = config.layout === "line";
    return [
        {
            name: "layout",
            required: true,
            selector: { select: { mode: "dropdown", options: LAYOUTS.map((value) => ({ value, label: text(`editor.layout_${value}`) })) } },
        },
        ...(line ? [] : [{ name: "title", selector: { text: {} } }]),
        // WUD reaches Home Assistant over MQTT; its devices are the ones that own WUD's update entities.
        {
            name: "device",
            selector: { device: { filter: { integration: "mqtt" }, entity: { domain: "update" } } },
        },
        { name: "entities", selector: { entity: { multiple: true, include_entities: entities } } },
        { name: "exclude", selector: { entity: { multiple: true, include_entities: entities } } },
        { name: "manual", selector: { entity: { multiple: true, include_entities: entities } } },
        ...(line
            ? []
            : [
                  {
                      name: "when_quiet",
                      required: true,
                      selector: {
                          select: {
                              mode: "dropdown",
                              options: WHEN_QUIET.map((value) => ({ value, label: text(`editor.when_quiet_${value}`) })),
                          },
                      },
                  },
              ]),
        // Held to a height, by the layout tab's rows or its own, the card gives its list the room there is.
        ...(line || heightStyle(config, "grid") ? [] : [{ name: "list_rows", selector: { number: { min: 1, max: 20, mode: "box" } } }]),
        { name: "read_only", selector: { boolean: {} } },
    ];
}

@customElement("wud-queue-card-editor")
export class WudQueueCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: WudQueueCardConfig = { type: "custom:wud-queue-card" };

    public setConfig(config: WudQueueCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        return html`
            <ha-form
                .hass=${this.hass}
                .data=${{
                    ...this.config,
                    layout: this.config.layout ?? LAYOUTS[0],
                    when_quiet: this.config.when_quiet ?? WHEN_QUIET[0],
                    list_rows: this.config.list_rows ?? DEFAULT_LIST_ROWS,
                }}
                .schema=${schema(this.hass, this.config, (key) => this.text(key))}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
    }

    private valueChanged(event: CustomEvent<{ value: WudQueueCardConfig }>): void {
        const config: WudQueueCardConfig = { ...event.detail.value };
        // The defaults are left out of the YAML.
        if (config.when_quiet === WHEN_QUIET[0]) delete config.when_quiet;
        if (config.layout === LAYOUTS[0]) delete config.layout;
        if (!config.read_only) delete config.read_only;
        if (config.list_rows == null || config.list_rows === DEFAULT_LIST_ROWS) delete config.list_rows;
        // Whatever is emptied is left out, so the configuration stays short.
        // An empty title stays: it is how the card is set to have none.
        if (config.title == null) delete config.title;
        for (const key of ["device", "entities", "exclude", "manual"] as const) {
            const value = config[key];
            if (value === undefined || value === null || String(value) === "" || (Array.isArray(value) && value.length === 0)) {
                delete config[key];
            }
        }
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        const key = `editor.${name}_helper`;
        const helper = translate(this.language(), key);
        return helper === key ? undefined : helper;
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "wud-queue-card-editor": WudQueueCardEditor;
    }
}
