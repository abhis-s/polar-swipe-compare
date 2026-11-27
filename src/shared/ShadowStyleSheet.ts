/**
 * Manages injecting and cleanly removing a stylesheet inside a ShadowRoot
 * using Constructable Stylesheets with a <style> fallback.
 */
export class ShadowStyleSheet {
	private readonly cssText: string;
	private root: ShadowRoot | null = null;
	private sheet: CSSStyleSheet | null = null;
	private fallbackEl: HTMLStyleElement | null = null;

	constructor(cssText: string) {
		this.cssText = cssText;
	}

	attach(root: ShadowRoot | null): void {
		if (!root || (this.root === root && (this.sheet || this.fallbackEl))) {return;}
		this.detach();
		this.root = root;

		if ('adoptedStyleSheets' in root && typeof CSSStyleSheet !== 'undefined') {
			const sheet = new CSSStyleSheet();
			sheet.replaceSync(this.cssText);
			root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
			this.sheet = sheet;
		} else {
			const styleEl = document.createElement('style');
			styleEl.textContent = this.cssText;
			root.appendChild(styleEl);
			this.fallbackEl = styleEl;
		}
	}

	detach(): void {
		if (this.root && this.sheet) {
			this.root.adoptedStyleSheets = this.root.adoptedStyleSheets.filter(
				(existing) => existing !== this.sheet,
			);
			this.sheet = null;
		}
		if (this.fallbackEl) {
			this.fallbackEl.remove();
			this.fallbackEl = null;
		}
		this.root = null;
	}
}
