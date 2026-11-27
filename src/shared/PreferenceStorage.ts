import type { SwipeOrientation } from '../plugin/types';

export type StoredTheme = 'light' | 'dark';

export interface SwipePreferences {
	enabled: boolean;
	orientation: SwipeOrientation;
	position: number;
	firstLayerId: string;
	secondLayerId: string;
	collapsed: boolean;
}

export interface AppPreferences {
	version: 1;
	theme?: StoredTheme;
	swipe?: Partial<SwipePreferences>;
	overlays?: Record<string, boolean>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseSwipePreferences(raw: unknown): Partial<SwipePreferences> | undefined {
	if (!isRecord(raw)) {return undefined;}
	const result: Partial<SwipePreferences> = {};

	if (typeof raw.enabled === 'boolean') {
		result.enabled = raw.enabled;
	}
	if (raw.orientation === 'horizontal' || raw.orientation === 'vertical') {
		result.orientation = raw.orientation;
	}
	if (typeof raw.position === 'number' && Number.isFinite(raw.position)) {
		result.position = Math.min(1, Math.max(0, raw.position));
	}
	if (typeof raw.firstLayerId === 'string') {
		result.firstLayerId = raw.firstLayerId;
	}
	if (typeof raw.secondLayerId === 'string') {
		result.secondLayerId = raw.secondLayerId;
	}
	if (typeof raw.collapsed === 'boolean') {
		result.collapsed = raw.collapsed;
	}

	return result;
}

function parseOverlays(raw: unknown): Record<string, boolean> | undefined {
	if (!isRecord(raw)) {return undefined;}
	const result: Record<string, boolean> = {};
	for (const [key, value] of Object.entries(raw)) {
		if (typeof value === 'boolean') {
			result[key] = value;
		}
	}
	return result;
}

export class PreferenceStorage {
	private readonly storageKey: string;
	private debounceTimer: number | undefined;

	constructor(storageKey: string) {
		this.storageKey = storageKey;
	}

	load(): AppPreferences {
		try {
			const raw = window.localStorage.getItem(this.storageKey);
			if (!raw) {return { version: 1 };}
			const parsed: unknown = JSON.parse(raw);
			if (!isRecord(parsed) || parsed.version !== 1) {
				return { version: 1 };
			}

			const prefs: AppPreferences = { version: 1 };
			if (parsed.theme === 'light' || parsed.theme === 'dark') {
				prefs.theme = parsed.theme;
			}
			const swipe = parseSwipePreferences(parsed.swipe);
			if (swipe) {
				prefs.swipe = swipe;
			}
			const overlays = parseOverlays(parsed.overlays);
			if (overlays) {
				prefs.overlays = overlays;
			}
			return prefs;
		} catch {
			return { version: 1 };
		}
	}

	setTheme(theme: StoredTheme): void {
		const current = this.load();
		this.save({ ...current, theme });
	}

	setOverlay(layerId: string, visible: boolean): void {
		const current = this.load();
		this.save({
			...current,
			overlays: {
				...current.overlays,
				[layerId]: visible,
			},
		});
	}

	patchSwipe(patch: Partial<SwipePreferences>): void {
		const current = this.load();
		this.save({
			...current,
			swipe: {
				...current.swipe,
				...patch,
			},
		});
	}

	patchSwipeDebounced(patch: Partial<SwipePreferences>, delayMs = 150): void {
		window.clearTimeout(this.debounceTimer);
		this.debounceTimer = window.setTimeout(() => {
			this.patchSwipe(patch);
		}, delayMs);
	}

	cancelPending(): void {
		window.clearTimeout(this.debounceTimer);
	}

	private save(prefs: AppPreferences): void {
		try {
			window.localStorage.setItem(this.storageKey, JSON.stringify(prefs));
		} catch {
			// Ignore storage quota or private-mode errors
		}
	}
}

export const appPreferences = new PreferenceStorage('kiel-map-compare:prefs');
