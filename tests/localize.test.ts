import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { LANGUAGE_CODES, translate } from "../src/localize/localize";
import { ICON_MODES, LAYOUTS, WHEN_QUIET } from "../src/types";

// The tests run from the repository root.
const FOLDER = join(process.cwd(), "src", "localize", "languages");

function keys(table: Record<string, unknown>, prefix = ""): string[] {
    return Object.entries(table).flatMap(([key, value]) =>
        value !== null && typeof value === "object" ? keys(value as Record<string, unknown>, `${prefix}${key}.`) : [`${prefix}${key}`],
    );
}

function language(code: string): Record<string, unknown> {
    return JSON.parse(readFileSync(join(FOLDER, `${code}.json`), "utf8"));
}

describe("languages", () => {
    it("are every JSON file in the languages folder", () => {
        const files = readdirSync(FOLDER)
            .filter((file) => file.endsWith(".json"))
            .map((file) => file.replace(/\.json$/, "").toLowerCase())
            .sort();
        expect(LANGUAGE_CODES).toEqual(files);
        expect(LANGUAGE_CODES).toContain("en");
    });

    it.each(LANGUAGE_CODES.filter((code) => code !== "en"))("%s has the same keys as English", (code) => {
        expect(keys(language(code)).sort()).toEqual(keys(language("en")).sort());
    });

    it("have every key the code names", () => {
        const english = keys(language("en"));
        const source = join(process.cwd(), "src");
        const named = readdirSync(source)
            .filter((file) => file.endsWith(".ts"))
            .flatMap((file) => [
                ...readFileSync(join(source, file), "utf8").matchAll(/"((?:common|editor|error|line|status|tile)\.[a-z_0-9]+)"/g),
            ])
            .map((match) => match[1]);
        expect(named.length).toBeGreaterThan(20);
        // The keys put together from parts: a row's status pill (a pending row has its button instead), a failure's reason,
        // a count with its noun, and the editor's labels and choices.
        const built = [
            ...["queued", "running", "done", "failed", "not_run", "manual"].map((status) => `status.${status}`),
            ...["service", "start", "version", "timeout"].map((reason) => `error.${reason}`),
            ...["containers", "not_running", "projects", "missing", "away"].flatMap((noun) => [`common.${noun}`, `common.${noun}_one`]),
            ...[
                "layout",
                "title",
                "icon_mode",
                "icon",
                "icon_color",
                "device",
                "entities",
                "exclude",
                "manual",
                "when_quiet",
                "list_rows",
                "read_only",
            ].map((field) => `editor.${field}`),
            ...LAYOUTS.map((layout) => `editor.layout_${layout}`),
            ...ICON_MODES.map((mode) => `editor.icon_mode_${mode}`),
            ...WHEN_QUIET.map((mode) => `editor.when_quiet_${mode}`),
        ];
        const missing = [...new Set([...named, ...built])].filter((key) => !english.includes(key));
        expect(missing).toEqual([]);
    });

    it("fall back to English for a language the card lacks, and to the key for one nobody has", () => {
        expect(translate("fi-FI", "common.title")).toBe("Docker-kontit");
        expect(translate("fi_FI", "common.title")).toBe("Docker-kontit");
        expect(translate("xx-YY", "common.title")).toBe(translate("en", "common.title"));
        expect(translate("xx", "common.title")).toBe(translate("en", "common.title"));
        expect(translate("fi", "no.such.key")).toBe("no.such.key");
    });
});
