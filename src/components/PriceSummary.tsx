import { Link } from "react-router-dom";
import { Card } from "react-bootstrap";
import {
	ACCIDENT_TOW_RATE,
	BOOST_RATE,
	ESTIMATE_DISCLAIMER,
	INCLUDED_KM,
	LOCKOUT_RATE,
	PER_KM_RATE,
	TAX_NOTE,
	TIRE_CHANGE_RATE,
	TOW_RATES,
	formatCad,
} from "../content/rates";
import { TOW_COST_CALCULATOR_PATH } from "../content/routes";

/** Built from rates.ts, the calculator's source, so the hub pages can't disagree with it. */
const PRICE_LINES: readonly { label: string; price: string }[] = [
	{
		label: "Towing",
		price: `${formatCad(TOW_RATES.twoWheelDrive.hookup)} (${TOW_RATES.twoWheelDrive.shortLabel}) or ${formatCad(
			TOW_RATES.allWheelDrive.hookup,
		)} (${TOW_RATES.allWheelDrive.shortLabel}), first ${INCLUDED_KM} km included, then ${formatCad(PER_KM_RATE)} per km`,
	},
	{ label: `Accident tow hook-up in ${ACCIDENT_TOW_RATE.area}`, price: formatCad(ACCIDENT_TOW_RATE.hookup) },
	{ label: LOCKOUT_RATE.name, price: `from ${formatCad(LOCKOUT_RATE.price)} in Brampton` },
	{ label: BOOST_RATE.name, price: `from ${formatCad(BOOST_RATE.price)} in Brampton` },
	{ label: `${TIRE_CHANGE_RATE.name} (your spare)`, price: formatCad(TIRE_CHANGE_RATE.price) },
];

interface PriceSummaryProps {
	heading: string;
	className?: string;
}

/** Compact "what it costs" block for hub pages, linking the tow cost calculator. */
const PriceSummary = ({ heading, className = "" }: PriceSummaryProps) => (
	<Card className={`border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white ${className}`}>
		<h2 className="h3 fw-bold mb-3">{heading}</h2>
		<ul className="list-unstyled mb-3">
			{PRICE_LINES.map(line => (
				<li key={line.label} className="py-2 border-bottom">
					<strong>{line.label}:</strong> {line.price}
				</li>
			))}
		</ul>
		<p className="text-secondary small mb-3">
			{TAX_NOTE} Outside Brampton, lockout and boost prices depend on distance. {ESTIMATE_DISCLAIMER}
		</p>
		<Link to={TOW_COST_CALCULATOR_PATH} className="fw-medium">
			Get an instant estimate with the tow cost calculator →
		</Link>
	</Card>
);

export default PriceSummary;
