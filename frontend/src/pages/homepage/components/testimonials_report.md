# Google Reviews as Testimonials — Investigation Report

## Question
Can `testimonials.tsx` pull live reviews from Google (Places API) instead of the hardcoded i18n data in `translation.json`, and can it be done on the free Essentials tier?

## Findings

**Field tiers.** Places API (New) bills Place Details by which field tier is requested, not per field:
- Essentials — id, name, address, location, types, opening hours
- Pro — business status, price level, primary type
- Enterprise — adds `rating`, `userRatingCount`, website, phone
- Enterprise + Atmosphere — adds `reviews` (review text, author, rating)

`reviews` only exists in Enterprise + Atmosphere. Requesting even one Atmosphere-tier field bills the entire call at that tier's rate. **There is no way to get review text on the Essentials tier** — this is a fixed product limitation, not a config option.

**Cost.** Enterprise + Atmosphere runs roughly $0.025–0.03 per request. With a design that caches results server-side and only re-fetches when an admin manually triggers a reload (no per-pageview calls), volume stays in the range of a handful of requests per month — a few cents total, absorbed entirely by Google's $200/month recurring Maps Platform credit (~6,000+ free reloads/month). Net cost in practice: $0.

## Resolution
Reviews integration requires the Enterprise + Atmosphere tier; Essentials is not viable. Given the negligible cost under the manual-reload-only caching design, this is not a blocker.

## Status
Investigation and cost validation complete. Implementation (backend caching endpoint + admin reload trigger + frontend wiring) not yet started.
