import { addWatermark, getImageProxyUrl, isExternalUrl, waitForImages } from "#lib/utils.ts";
import { toPng } from "html-to-image";

/**
 * Saves a 2026 slide as a PNG stamped with "skywrapped.app", so people who see a shared image learn
 * where it came from. The moving backgrounds are paused for the capture, elements marked
 * `data-ui-overlay` (the navigation) are left out, and external images go through the image proxy
 * so the canvas is not tainted.
 */
export async function downloadSlide(element: HTMLElement, filename: string): Promise<void> {
	const replacements: Array<{ img: HTMLImageElement; originalSrc: string }> = [];
	element.classList.add("sw26-still");

	try {
		for (const img of element.querySelectorAll("img")) {
			if (img.src && isExternalUrl(img.src)) {
				replacements.push({ img, originalSrc: img.src });
				img.src = getImageProxyUrl(img.src);
			}
		}
		if (replacements.length > 0) {
			await waitForImages(element);
		}
		await document.fonts.ready;

		const dataUrl = await toPng(element, {
			backgroundColor: "#0E0C16",
			pixelRatio: 2,
			filter: (node) => !(node instanceof HTMLElement && node.hasAttribute("data-ui-overlay")),
		});
		const stamped = await addWatermark(dataUrl, "skywrapped.app");

		const link = document.createElement("a");
		link.href = stamped;
		link.download = `${filename}.png`;
		document.body.appendChild(link);
		link.click();
		link.remove();
	} finally {
		for (const { img, originalSrc } of replacements) {
			img.src = originalSrc;
		}
		element.classList.remove("sw26-still");
	}
}
