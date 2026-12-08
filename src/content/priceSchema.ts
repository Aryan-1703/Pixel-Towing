/**
 * Service + Offer JSON-LD for the tow cost calculator, built from rates.ts so
 * the machine-readable prices are the same numbers the page shows.
 *
 * Every offer is named as an estimate, and the description says nothing is
 * final until it's confirmed by phone. No Google rich result uses this; it
 * makes the published rates unambiguous for search engines and AI answers.
 */
import { BUSINESS_REF } from "./site";
import {
	ACCIDENT_TOW_RATE,
	INCLUDED_KM,
	PER_KM_RATE,
	PRICES_INCLUDE_HST,
	ROADSIDE_RATES,
	TAX_NOTE,
	TOW_RATES,
	DRIVE_TYPES,
	type RoadsideRate,
} from "./rates";

const CURRENCY = "CAD";
/** UN/CEFACT code for "kilometre", the unit of the per-km rate. */
const UNIT_KILOMETRE = "KMT";

interface OfferInput {
	name: string;
	price: number;
	/** true → the price is a starting price ("from $50"), sent as minPrice. */
	startingFrom?: boolean;
	unitCode?: string;
}

const offer = ({ name, price, startingFrom = false, unitCode }: OfferInput) => ({
	"@type": "Offer",
	name: `${name} (estimate)`,
	priceCurrency: CURRENCY,
	priceSpecification: {
		"@type": "UnitPriceSpecification",
		...(startingFrom ? { minPrice: price } : { price }),
		priceCurrency: CURRENCY,
		valueAddedTaxIncluded: PRICES_INCLUDE_HST,
		...(unitCode ? { unitCode } : {}),
	},
});

/** "from" prices are the Brampton price (rates.ts notes); outside Brampton they depend on distance. */
const roadsideOffer = (rate: RoadsideRate) =>
	offer({
		name: rate.startingFrom ? `${rate.name} in Brampton` : rate.name,
		price: rate.price,
		startingFrom: rate.startingFrom,
	});

export const buildPriceServiceSchema = (pageUrl: string) => ({
	"@context": "https://schema.org",
	"@type": "Service",
	"@id": `${pageUrl}#service`,
	name: "Towing and roadside assistance in Brampton and the GTA",
	serviceType: "Towing",
	provider: BUSINESS_REF,
	url: pageUrl,
	description: `Estimated prices. ${TAX_NOTE} Nothing is final until we confirm the price by phone before we dispatch.`,
	offers: [
		...DRIVE_TYPES.map(drive =>
			offer({ name: `Tow, ${TOW_RATES[drive].shortLabel}, first ${INCLUDED_KM} km`, price: TOW_RATES[drive].hookup }),
		),
		offer({ name: `Each km after the first ${INCLUDED_KM} km`, price: PER_KM_RATE, unitCode: UNIT_KILOMETRE }),
		offer({ name: `Accident tow hook-up in ${ACCIDENT_TOW_RATE.area}`, price: ACCIDENT_TOW_RATE.hookup }),
		...ROADSIDE_RATES.map(roadsideOffer),
	],
});
