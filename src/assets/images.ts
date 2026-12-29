/**
 * Photo registry: one place for each image's file, intrinsic size (for
 * width/height attributes, which prevent layout shift) and default alt text.
 *
 * Photos wider than ~700px also carry a 640px-wide copy (`*-640w.webp`) in
 * `srcSet`, so small slots (homepage cards, phones at 1x) don't download the
 * full file. Render them with `imgAttrs(image, IMAGE_SIZES.<slot>)`. When you
 * add or replace a large photo, add its 640w copy the same way.
 */
import accidentTowing from "./accident-towing-brampton.webp";
import accidentTowing640 from "./accident-towing-brampton-640w.webp";
import flatbedTowing from "./flatbed-towing-brampton.webp";
import flatbedTowing640 from "./flatbed-towing-brampton-640w.webp";
import flatTireChange from "./flat-tire-change-brampton.webp";
import batteryBoost from "./battery-boost-brampton.webp";
import carLockout from "./car-lockout-service-brampton.webp";
import scrapCarRemoval from "./scrap-car-removal-brampton.webp";
import scrapCarRemoval640 from "./scrap-car-removal-brampton-640w.webp";
import privatePropertySign from "./private-property-parking-sign.webp";
import privatePropertySign640 from "./private-property-parking-sign-640w.webp";
import lostKeyFob from "./lost-car-key-fob.webp";
import lostKeyFob640 from "./lost-car-key-fob-640w.webp";

export interface SiteImage {
	src: string;
	width: number;
	height: number;
	alt: string;
	/** Width descriptors for the smaller copies plus the original, e.g. "a.webp 640w, b.webp 1200w". */
	srcSet?: string;
}

export const IMAGES = {
	accidentTowing: {
		src: accidentTowing,
		srcSet: `${accidentTowing640} 640w, ${accidentTowing} 1200w`,
		width: 1200,
		height: 630,
		alt: "Tow truck recovering a damaged car after a collision",
	},
	flatbedTowing: {
		src: flatbedTowing,
		srcSet: `${flatbedTowing640} 640w, ${flatbedTowing} 1000w`,
		width: 1000,
		height: 563,
		alt: "Car secured on a flatbed tow truck",
	},
	flatTireChange: {
		src: flatTireChange,
		width: 614,
		height: 320,
		alt: "Roadside technician changing a flat tire",
	},
	batteryBoost: {
		src: batteryBoost,
		width: 710,
		height: 562,
		alt: "Technician boosting a car battery",
	},
	carLockout: {
		src: carLockout,
		width: 612,
		height: 408,
		alt: "Worried driver locked out of a car, looking in through the window",
	},
	scrapCarRemoval: {
		src: scrapCarRemoval,
		srcSet: `${scrapCarRemoval640} 640w, ${scrapCarRemoval} 960w`,
		width: 960,
		height: 540,
		alt: "Old car being removed for scrap",
	},
	privatePropertySign: {
		src: privatePropertySign,
		srcSet: `${privatePropertySign640} 640w, ${privatePropertySign} 1200w`,
		width: 1200,
		height: 800,
		alt: "Private property sign in a parking lot reading: no unauthorized parking",
	},
	lostKeyFob: {
		src: lostKeyFob,
		srcSet: `${lostKeyFob640} 640w, ${lostKeyFob} 1200w`,
		width: 1200,
		height: 800,
		alt: "Illustration of a car key fob lost in the snow, with footprints leading to a parked car",
	},
} as const satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof IMAGES;

/** `sizes` values for the layouts that show photos (Bootstrap breakpoints: md 768, lg 992, xl 1200). */
export const IMAGE_SIZES = {
	/** Homepage service cards: 1 / 2 / 4 per row. */
	homeCard: "(min-width: 1200px) 312px, (min-width: 768px) 50vw, 100vw",
	/** /services cards: 1 / 2 / 3 per row. */
	serviceCard: "(min-width: 992px) 33vw, (min-width: 768px) 50vw, 100vw",
	/** A `Col lg={6}` column. */
	halfColumn: "(min-width: 992px) 50vw, 100vw",
	/** A `Col lg={8}` article or content column. */
	contentColumn: "(min-width: 992px) 66vw, 100vw",
} as const;

/** `<img>` attributes for a registry photo; `sizes` only matters when the photo has a `srcSet`. */
export const imgAttrs = (image: SiteImage, sizes: string) => ({
	src: image.src,
	alt: image.alt,
	width: image.width,
	height: image.height,
	...(image.srcSet ? { srcSet: image.srcSet, sizes } : {}),
});
