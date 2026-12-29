/**
 * Blog posts 6–11 of the blog list.
 * Split from ../blogPosts.ts only to keep files under 800 lines: BLOG_POSTS
 * there joins the parts in order, which is the order of the blog list and the
 * sitemap. Only change dateModified when the article content actually changes.
 */
import {
	type BlogPost,
	SOURCES,
	ACCIDENT_PRICE_LINE,
	REVIEWED_2026_11,
} from "./shared";

export const POSTS_PART_2 = [
	{
		slug: "total-loss-vehicle-ontario-guide",
		title: "My Car Is a Total Loss in Ontario — What Happens Next?",
		metaTitle: "Total Loss Vehicle Ontario: What Happens Next | Pixel Towing",
		excerpt:
			"Car written off in Ontario? How the payout is calculated, whether your premium goes up, what happens to the car, and how to respond to a low offer.",
		category: "Total Loss",
		categoryColor: "danger",
		datePublished: "2025-03-15",
		dateModified: "2026-11-13",
		reviewedNote: REVIEWED_2026_11,
		content: `
## What Does "Total Loss" Mean?

When an insurer declares your vehicle a total loss (a write-off), it has decided that repairing it would cost more than the vehicle's actual cash value (ACV). FSRA's [claims booklet](${SOURCES.fsraClaimsBooklet}) puts it this way: your insurer will likely treat the vehicle as a total loss and offer a cash settlement if the necessary repairs would cost more than its actual cash value — and in most cases, buying a replacement is your responsibility.

A total loss doesn't necessarily mean the car is destroyed — it means the insurer pays the lower of the repair cost and the car's value, and here the value is lower.

## How Much Will Insurance Pay for a Totaled Car?

**Usually the vehicle's actual cash value at the time of the loss, minus any deductible that applies.** FSRA says actual cash value takes into account the vehicle's mileage, age, overall condition and average retail selling price. For example, a car with an actual cash value of $12,000 and a $500 deductible would pay out $11,500. FSRA also notes that you can expect to pay your full deductible unless the accident wasn't your fault or was only partly your fault — so if you weren't at fault, the deduction may be smaller or nothing.

Insurers typically estimate that value using:

- **Valuation tools and book values**
- **Comparable vehicles** for sale in your market
- **Age, mileage, options and condition**

Automated valuations can miss things — recent major repairs, new tires, a high trim level or documented maintenance. FSRA advises telling your adjuster about recent work that could increase the vehicle's value; they may ask for receipts. Routine repairs that only keep the car in good running order may not raise its value. See FSRA's [claims booklet](${SOURCES.fsraClaimsBooklet}).

### Bought the car new? Check for OPCF 43

The standard policy lets your insurer deduct depreciation when it settles. The optional [OPCF 43 endorsement](${SOURCES.fsraOpcf43}) removes that right if you're the original owner, the vehicle was new when you took delivery, and the loss happens within the period stated on your policy. Your deductible still applies. Check your certificate of insurance to see whether you have it.

## Will My Insurance Premium Go Up After a Total Loss?

**The write-off itself doesn't decide it — fault does.** A total loss is settled like any other claim. FSRA's current guidance: any at-fault finding is recorded on your insurance record, and if you're found **50 percent or more at fault**, there's a good chance your premium will go up at your next renewal. How a smaller share of fault affects your rate depends on your insurer's rating rules. See [FSRA: after an accident — understanding the claims process](${SOURCES.fsraClaims}).

Fault is decided under Ontario's Fault Determination Rules, not by how badly the car was damaged. If you think the fault decision is wrong, ask your adjuster to explain how it was reached and to review it. Our guide to [what car insurance covers after a collision](/blog/car-insurance-towing-coverage-ontario) covers how fault affects the rest of your claim.

## What If the Total-Loss Offer Is Too Low?

Your policy and your insurer's claims process govern how disputes are handled. In general, it helps to:

### 1. Gather evidence of pre-accident condition
Service records, receipts for recent work, photos taken before the collision and documentation of options or upgrades.

### 2. Find comparable vehicles
Look up listings for the same year, make, model and trim with similar mileage in your area.

### 3. Ask how the value was calculated
Ask the adjuster for the valuation report and the comparables used, and point out anything that doesn't match your vehicle.

### 4. Put your response in writing
Send your evidence and the value you believe is fair. Ask your insurer how its dispute or appraisal process works if you still disagree. FSRA's [claims guidance](${SOURCES.fsraClaims}) explains where to go if you can't resolve a dispute with your insurer.

## What Happens to My Car After a Write-Off?

If you accept the settlement, the insurer usually takes ownership of the vehicle. Some insurers allow you to keep it for a reduced settlement.

Either way, Ontario brands written-off vehicles under its [Mandatory Vehicle Branding Program](${SOURCES.vehicleBranding}). Only vehicles branded "None" or "Rebuilt" can be driven on Ontario roads:

- **Irreparable:** written off as a total loss; it can only be used for parts or scrap and can't be driven again in Ontario
- **Salvage:** written off, but it can be repaired or used for parts or scrap. A repaired Salvage vehicle must pass a structural inspection at a registered DriveON Vehicle Inspection Centre to be re-branded **Rebuilt**

The registered owner has 90 days to appeal a Salvage or Irreparable brand — Ontario says that window is set by the Highway Traffic Act and can't be extended. A vehicle you keep that's branded Irreparable can only go for parts or scrap — our [scrap car removal](/services/scrap-car-removal) includes free towing.

Rental coverage, if you have it, usually has limits on how long it continues after a total-loss decision. Ask your insurer when your rental coverage ends — our [rental car guide](/blog/collision-repair-rental-car-brampton) lists what to check. Once the claim is settled, call your insurer or broker to take the vehicle off your policy or move the coverage to its replacement.

## Who Pays Storage While the Claim Is Decided?

If the vehicle is sitting in a storage yard, daily storage fees may apply while the claim is decided. Ask your adjuster who is paying storage and whether the vehicle should be moved. If a vehicle is moved from one shop to another, the first may still bill towing, storage and administrative fees that your insurer may not cover — so agree on the move with your adjuster first. If it does need moving, a [flatbed tow](/services/vehicle-transport) can take it to wherever you choose.

This article is general information, not legal or insurance advice.

---

**Need a vehicle moved from a scene or storage yard in Brampton or the GTA? Call 647-673-9755.**
    `,
	},

	{
		slug: "oem-vs-aftermarket-parts-collision-repair",
		title: "OEM vs Aftermarket Parts for Collision Repair — What's the Difference?",
		metaTitle: "OEM vs Aftermarket Parts for Collision Repair | Pixel Towing",
		excerpt:
			"OEM vs aftermarket parts — the practical differences in fit, safety and resale value, and the questions to ask before you authorize a collision repair.",
		category: "Repair Knowledge",
		categoryColor: "primary",
		datePublished: "2025-03-20",
		dateModified: "2026-11-11",
		content: `
## What Are OEM Parts?

OEM stands for Original Equipment Manufacturer. OEM parts are made by, or for, your vehicle's manufacturer — the same parts the car was built with.

## What Are Aftermarket Parts?

Aftermarket parts are made by other companies to fit a range of vehicles. Quality varies by manufacturer: some are close to OEM, others are not. Recycled (used OEM) parts are a third option.

## Why Repair Estimates Include Non-OEM Parts

Aftermarket and recycled parts usually cost less. Many policies allow repairs with parts of "like kind and quality", so an approved estimate may include them. Check your policy wording to see what yours says; our guide to [what Ontario car insurance covers after a collision](/blog/car-insurance-towing-coverage-ontario) lists the questions to ask.

## What We See on Our Own Repair Files

At the collision repair facility we have an interest in, the parts decision usually follows the age of the car. On newer vehicles, we install OEM parts when the insurer approves them on the estimate. On older vehicles, insurers usually tell us to install aftermarket parts instead. Either way, it's the approved estimate — not the shop — that sets which parts the insurer pays for, so ask to see the parts list before you sign.

## Differences That Can Matter to You

### Fit and finish
OEM parts are designed for your specific vehicle. Aftermarket panels can differ in fit, which can show up as uneven gaps or wind noise.

### Safety-related parts
For structural and safety-related components, ask the shop how the part has been tested for your vehicle and follow the manufacturer's repair procedures.

### Resale and leases
Buyers and dealers may look closely at repair quality. If your vehicle is leased, check the lease agreement — some require OEM parts for repairs.

## Questions to Ask Before Authorizing Repairs

- "Will you use OEM, aftermarket or recycled parts?"
- "Can I see the parts list on the estimate?"
- "If my insurer approves aftermarket parts, can I pay the difference for OEM?"

Whether you can upgrade to OEM, and who pays the difference, depends on your policy and the approved estimate. Ask your insurer and your repair shop before work starts.

This article is general information, not insurance advice.

---

**Need an [accident tow to the repair shop of your choice](/accident-recovery) in Brampton or the GTA? Call 647-673-9755.**
    `,
	},

	{
		slug: "deductible-waived-collision-repair-brampton",
		title: "Deductible Help on a Collision Repair: How It Works and What to Ask",
		metaTitle: "Deductible Help on Collision Repairs | Pixel Towing",
		excerpt:
			"Some collision shops can lower what you pay toward your deductible. Here's how legitimate deductible help works, where the line is, and what to ask first.",
		category: "Deductible Help",
		categoryColor: "success",
		datePublished: "2025-04-01",
		dateModified: "2026-11-16",
		reviewedNote: REVIEWED_2026_11,
		content: `
## Can a Repair Shop Help With Your Deductible?

Sometimes, yes. A collision shop can choose to lower what **you** pay toward your deductible by taking that reduction out of its own margin on the repair. Done properly, your insurer pays exactly the same share of the approved estimate it would pay at any other shop; the shop simply collects less from you, or nothing, when you pick up your car. What a shop must never do is recover that money from your insurer.

## First: What Your Deductible Is

Your deductible is the part of a claim your policy says you pay. Whether you pay one at all, and how much, depends on your coverage and on who was at fault, so your insurer is the one to confirm it. FSRA explains the steps in its [guide to the claims process](${SOURCES.fsraClaims}).

On a repair claim, the money usually works like this:

- Your insurer's appraiser approves an estimate for the repair.
- Your insurer pays the shop its share: the approved estimate minus your deductible.
- You pay the shop the rest, which is your deductible.

## How Legitimate Deductible Help Works

Deductible help only changes that last line. The shop lowers the amount **you** owe it, and the reduction comes out of the shop's own margin on the job.

- **The estimate doesn't change.** The insurer's appraiser decides what the repair includes. Nothing is added to make room for your deductible.
- **The insurer pays its normal share.** It pays the approved estimate minus your deductible, the same as it would at any shop.
- **The shop earns less on the job.** That's the cost of the help, and the shop carries it.
- **You pay less at pickup.** Normally you'd pay your deductible to the shop when you collect your car. With deductible help, the shop collects less of it, or none.

A simple way to picture it: with a $500 deductible, your insurer's payment is the same whether the shop reduces your share or not. The only difference is how much of that $500 you pay and how much the shop gives up.

## Why It Depends on the Repair

Because the help comes out of the shop's own margin, a shop can only offer what the job allows. On a larger repair it may be able to cover more of your deductible, sometimes all of it. On a smaller one it may only be able to help a little, or not at all. A good shop tells you which applies before you authorize the repair, not after.

What should never change is the repair itself. The scope comes from the damage and your insurer's appraisal, never from what would make deductible help possible. If anyone suggests adding damage or work to "make it work," walk away.

## The Line a Shop Must Never Cross

The illegitimate version of a "waived deductible" recovers the money from your insurer instead of from the shop's own margin, for example by:

- Inflating the estimate or adding labour hours that weren't needed
- Billing for parts that weren't installed or work that wasn't done
- Adding damage that your collision didn't cause

That is misrepresenting a claim. It can put your claim at risk even if the shop arranged it, and Ontario's insurance regulator has [penalized a repair shop for charging an insurer for repairs that weren't done and parts that weren't replaced](${SOURCES.fsraRepairBillingPenalty}).

## Questions to Ask Before You Agree

- "Does the amount billed to my insurer change at all because of this?"
- "Will the final invoice to my insurer match the approved estimate and the work actually done?"
- "How much of my deductible will you cover, and what will I owe at pickup?"
- "If my claim doesn't qualify, what will I owe?"

A trustworthy shop will answer these plainly before you commit.

## Your Right to Choose the Shop

You decide where your vehicle is repaired. FSRA says that as long as your insurer approves the estimate, you may have your vehicle repaired at the shop of your choice. Deductible help should never be a condition of a tow, and you shouldn't feel pressured at the scene.

Under Ontario's towing rules, a tow operator must also tell you if it has an interest in a shop it recommends. See [Ontario's tow rights page](${SOURCES.ontarioTowRights}) for what operators must do.

## How Pixel Towing Handles It

We have an interest in a collision repair facility (see [our accident recovery service](/accident-recovery)), and we tell you that before any referral. It's a suggestion, never a requirement: we'll tow your vehicle to the shop you choose.

If you repair with us, any deductible help:

- Comes only from our own margin on the repair
- Is never billed to your insurer and never changes the approved estimate
- Means you pay less of your deductible, or none, when you pick up your car
- Depends on the repair: not every claim qualifies, and we tell you what applies before you commit

Nothing is final until we confirm it with you before the repair starts.

## Common Questions

### Is deductible help the same as a "waived deductible"?

Usually, yes. Both mean the shop covers some or all of your deductible. What matters is where the money comes from: the shop's own margin is a discount, while recovering it from your insurer is not. Ask the questions above and you'll know which one you're being offered.

### Who stands behind the repair?

The shop that does the work. When you choose your own shop, your insurer will usually tell you that the repair and its warranty are that shop's responsibility, so ask for the shop's warranty terms in writing before you authorize the repair.

### Does it change my claim?

It shouldn't. Your insurer's share is based on the approved estimate either way. Whether a claim affects your premium depends on your insurer and who was at fault, not on a shop's discount.

${ACCIDENT_PRICE_LINE}

This article is general information, not legal or insurance advice.

---

**Questions about a tow or repair after a collision in Brampton? Call 647-673-9755.**
    `,
	},

	{
		slug: "collision-repair-rental-car-brampton",
		title: "Rental Car After an Accident in Brampton: How It Works, Even After Hours",
		metaTitle: "Rental Car After an Accident in Brampton | Pixel Towing",
		excerpt:
			"How rental coverage works after a collision in Ontario, what to check with your insurer, and how we can get you a rental right away, even after hours.",
		category: "Rental Car",
		categoryColor: "info",
		datePublished: "2025-04-08",
		dateModified: "2026-11-16",
		reviewedNote: REVIEWED_2026_11,
		content: `
## Can You Get a Rental Car Right After an Accident?

Yes, if your insurance covers a rental for this claim. After a collision in Brampton, we can offer you a rental right away, even late at night when rental counters are closed, once we've confirmed your coverage. You don't have to use ours: you can choose any rental company.

## Is a Rental Covered?

Coverage depends on your policy and the circumstances of the claim. In Ontario, a rental or replacement vehicle after a collision is usually optional coverage (often called transportation replacement coverage, or OPCF 20), with a daily limit and a total limit.

If you were not at fault, your own policy's Direct Compensation – Property Damage (DCPD) coverage may help pay for a replacement vehicle, if your policy includes DCPD. Your insurer can tell you which coverage applies. For towing and repairs, see [does car insurance cover towing in Ontario?](/blog/car-insurance-towing-coverage-ontario)

## Before You Pick Up a Rental, Ask Your Insurer

- Does my policy include rental or replacement-vehicle coverage?
- What is the daily limit, and the total limit?
- Does it apply to this claim, given who was at fault?
- Do I need approval before I take a rental, or will you reimburse me?

Without that confirmation, you may be responsible for some or all of the rental cost.

## Who Arranges the Rental

FSRA, Ontario's insurance regulator, says you have the right to choose a repair shop, tow operator or vehicle rental company. Your insurer may offer to arrange a rental through a company it works with; you can choose another. What the insurer pays is still set by your coverage. See [FSRA: after an accident — understanding the claims process](${SOURCES.fsraClaims}).

## Matching the Vehicle Class

Coverage limits may not stretch to the same class of vehicle you drive. If you need a particular size — for example an SUV or minivan for a family — ask what your daily limit covers before you book.

## When Coverage Runs Out

Rental coverage usually ends when the repair is complete, the total limit is reached, or a set period after a total-loss settlement. Ask your insurer which applies so you know your end date.

## How Our Rental Works

Alongside [accident towing and recovery](/accident-recovery), we offer rental vehicles through a business we have an interest in, and we tell you that before any referral. Here's how it works.

- **Right away, even after hours.** If your car can't be driven, or you don't feel safe driving it, we tow it and can have you in a rental the same night. Accidents don't wait for business hours, and neither do we.
- **What you need.** The same as at any rental company: your driver's licence, proof of insurance and a credit card for the deposit. You sign a rental agreement before you drive away.
- **We deal with your insurer for you.** Once you've opened your claim, send us the claim number within a couple of days. We then contact your insurer on your behalf to get the rental approved and sort out the billing.
- **We check your coverage first.** Before we hand over the keys, we confirm your policy covers a rental for this claim. That way the rental isn't declined later, for example because you were at fault and only have third-party liability, or you opted out of rental coverage when you set up your policy. We'll also tell you up front what we can bill to your insurer and what you'd owe if your coverage doesn't stretch to the full rental.
- **A $350 refundable deposit.** We hold $350 on a credit card in case of 407 ETR tolls or traffic and parking tickets during the rental. If one comes in, our rental office calls you to confirm it before anything is deducted. If everything's clear, the hold is released, usually within a week of returning the car.
- **A little extra time when you need it.** If your insurer ends the rental on a Friday, many rental counters need the car back that same day. We can usually give you at least one extra day, at our own expense.
- **Always your choice.** Using our rental is never a condition of a tow or a repair.

Nothing is final until we confirm the details with you, including your coverage, your dates and the deposit.

## Common Questions

### Do I have to rent from you if you tow my car?

No, it's your choice. You can use any rental company, including one your insurer arranges. We tell you about our interest in the rental business before we offer it.

### What do I need to rent from you?

The same as at any rental company: your driver's licence, proof of insurance and a credit card for the $350 deposit hold. You'll sign a rental agreement before you drive away. Then open your claim with your insurer and send us the claim number within a couple of days, and we'll contact your insurer on your behalf for the rental approval and billing.

### What if I only have third-party liability?

It depends on who was at fault. If you're not at fault at all, your insurer will usually cover a rental through your own policy's Direct Compensation – Property Damage (DCPD) coverage, unless you opted out of that coverage when you set up your policy. If you're at fault and only have third-party liability, a rental usually isn't covered and you'd owe the cost yourself. That's why we check your coverage before we hand over any keys.

### What's the deposit for, and when do I get it back?

It's a $350 hold on a credit card that covers 407 ETR tolls and traffic or parking tickets during the rental. If one comes in, we call you before deducting it. If there's nothing, the hold is released, usually within a week of returning the car.

### Can I keep the rental an extra day?

Usually, yes. If your insurer's rental ends on a Friday, we can usually give you at least one extra day at our own expense. We'll confirm the return date with you.

This article is general information, not insurance advice.

---

**Need a tow after a collision in Brampton? Call 647-673-9755.**
    `,
	},
	{
		slug: "locked-keys-in-car-what-to-do",
		title: "Locked Your Keys in the Car? What To Do Next (Brampton Driver's Guide)",
		metaTitle: "Locked Keys in Car? What To Do Next | Pixel Towing Brampton",
		excerpt:
			"Locked out of your car? What to check first, when to call 911, why coat hangers cause damage, and how a car lockout service gets you back in.",
		category: "Car Tips",
		categoryColor: "success",
		datePublished: "2026-10-11",
		dateModified: "2026-12-29",
		content: `
## Locked Out of Your Car? Start Here

Locking your keys in the car happens to almost every driver at some point — at a gas station, in a mall parking lot, or in your own driveway on a cold morning. Here's what to do, in order.

### Step 1: Is a Child or Pet Inside?

If a child or animal is locked in the vehicle — especially in summer heat or winter cold — **call 911 immediately**. Emergency services can respond and force entry if needed. Don't wait for a lockout service.

### Step 2: Check Every Door and the Trunk

It sounds obvious, but a rear door or the trunk is sometimes still unlocked. On many vehicles, an open trunk with fold-down seats is a way back into the cabin.

### Step 3: Look for a Spare Key

Is there a spare at home, with a family member, or with a coworker nearby? If someone can bring it in less time than a service call, that's the cheapest fix.

### Step 4: Check Your Roadside Coverage

Many roadside assistance plans, some car insurance add-ons and some credit cards include lockout service. A quick call to check can save you money.

### Step 5: Call a Car Lockout Service

If none of that works, call a professional [car lockout service](/services/lockout). Have ready:

- Your exact location (cross streets, parking level, or store name)
- Your vehicle's make, model and year
- Where the keys are (seat, ignition, trunk) and whether the engine is running

## Why Not Use a Coat Hanger or Slim Jim?

Modern car doors are packed with wiring, airbag sensors and power-lock mechanisms. A coat hanger or slim jim pushed into the door can scratch paint, tear weather stripping, or disconnect the lock linkage — a repair that often costs more than the lockout call. Professional technicians use air wedges and coated long-reach tools designed to minimize the risk of damage.

## Keys Locked in the Trunk

If the keys are in the trunk, a technician will usually open the cabin first and then use the interior trunk release or fold-down rear seats. Some vehicles disable the interior release when locked; your technician will explain the options.

## Push-to-Start Fob Locked Inside

Most push-to-start cars try to stop you locking the fob inside, but a weak fob battery or a fob left in the trunk can defeat that. Once the door is open, if the fob battery is dead the car may still start with the fob held against the start button — check your owner's manual.

## When You Need a Locksmith Instead

A lockout service opens the car when the key is inside it. If the key is **lost, broken, or won't start the car**, you'll need a new key cut and programmed by a dealer or automotive locksmith. A tow to the dealer or locksmith is often the fastest way to get that done. Our guide to [losing your only key fob](/blog/lost-only-car-key-fob-gta) explains what a dealer asks for.

## How To Avoid the Next Lockout

- Keep a spare key somewhere you can reach quickly — not inside the car
- Replace your key fob battery every couple of years, or when range drops
- Make a habit of keeping keys in your hand until the door is closed

---

**Locked out in Brampton, Mississauga or the GTA? Our [24/7 car lockout service](/services/lockout) can help — call 647-673-9755.**
    `,
	},
	{
		slug: "lost-only-car-key-fob-gta",
		title: "Lost Your Only Car Key Fob in the GTA? Here's What Happens Next",
		metaTitle: "Lost Your Only Car Key Fob in the GTA? | Pixel Towing",
		excerpt:
			"Lost your only car key fob? What a dealer asks for, how a replacement is programmed, and how to get the car there when you have no working key.",
		category: "Car Tips",
		categoryColor: "success",
		datePublished: "2026-12-29",
		contributor: {
			name: "CarHub Automotive Group",
			url: "https://carhub.ca",
			disclosure:
				"Guest post written by CarHub Automotive Group and edited by Pixel Towing, published as part of a cross-promotion between the two businesses.",
		},
		content: `
Locking your keys in the car is stressful. Losing your only key fob is worse: there's no spare to grab from the kitchen drawer, and opening the door won't get a modern car started. You'll need a replacement fob programmed by a dealer or an automotive locksmith who works on your make.

If it happens to you somewhere in the GTA, here's what to expect and how to get back on the road with as little hassle as possible. (Keys still inside the car? Read [what to do when your keys are locked in the car](/blog/locked-keys-in-car-what-to-do) instead.)

## First, Make Sure It's Really Gone

Retrace your steps before you plan a replacement: coat pockets, gym bags, the last store you visited, and the lost-and-found at work or on transit. If your vehicle has a connected-services app, check whether it can lock the car or show its last location while you look.

If the fob is truly lost, lock the vehicle if you can and keep it somewhere safe. A missing fob is a security risk until it's removed from your vehicle's memory.

## Why a Lost Fob Is Harder Than a Lost Key

Most vehicles from the last 20 years use a transponder key or smart fob. It carries a coded chip that has to match your vehicle's immobilizer. Without that match, the engine won't start, even with a perfectly cut key blade.

That means a replacement has two parts:

- **Getting the right fob** for your vehicle's make, model and year
- **Programming it** so your vehicle recognizes it, and erasing the lost one so it can no longer be used

## What a Dealer Will Ask For

A new fob can start your car, so a dealership has to confirm you own the vehicle before it makes one. Bring:

- **Your vehicle ownership or registration**, with the VIN (vehicle identification number)
- **Government-issued photo ID** that matches the name on the ownership
- **The vehicle itself**, in most cases, since programming is done with the vehicle on site

If the vehicle is leased or financed, the ownership may list the lender too. Bring what you have, and call ahead to ask what your dealer needs.

## How the Replacement Gets Programmed

At the dealership, the service team typically:

- Confirms ownership and looks up your vehicle by VIN
- Orders or pulls the correct fob and, if it has a blade, cuts the key by code
- Connects a diagnostic tool to your vehicle and programs the new fob to the immobilizer
- Removes the lost fob from the system, so it won't start your vehicle if someone finds it

Timing depends on whether the fob is in stock. Ask about parts availability when you book.

## Getting the Car to the Dealer With No Key

This is the step most drivers don't plan for. With no working fob, you usually can't drive to the dealership, so the vehicle needs a tow. A [flatbed tow](/services/vehicle-transport) carries the car with its wheels off the road.

When you call, tell the operator:

- That there's no key, so they bring the right equipment for a vehicle that may be locked and in park
- Your vehicle's make and model, and whether it's all-wheel drive
- Which dealership it's going to, and that you've booked a key replacement

Call the dealer's service department first, so they expect the vehicle and know the key is missing. You can estimate the tow with our [tow cost calculator](/tow-cost-calculator).

## Prevent It From Happening Again

- **Get a spare made now.** Programming a second fob while you still have one working is usually simpler than replacing your only one.
- **Keep the spare at home**, not in the vehicle.
- **Write down your VIN** and keep a photo of your ownership on your phone.
- **Save a 24/7 towing number** in your contacts before you need it.

## Need a Replacement Fob?

CarHub Automotive Group's service department replaces and programs key fobs for Chrysler, Jeep, Dodge, Ram and Fiat vehicles. Contact [CarHub](https://carhub.ca "sponsored") to check parts availability and book a time.

CarHub Automotive Group runs CarHub North York Chrysler (7200 Yonge St., Thornhill) and CarHub Caledon Chrysler (12435 Hwy 50, Bolton).

---

**No working key and need the car brought in? Pixel Towing runs 24/7 across Brampton and the GTA. Call 647-673-9755.**
    `,
	},
] as const satisfies readonly BlogPost[];
