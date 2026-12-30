# Handoff

Read [AGENTS.md](AGENTS.md) first. This page says where the work stands so any person or agent can pick it up.

## Lookup links from the import list (2026-12-30)

Every catalog named in Anna's Archive's data import guide was reviewed. Those without a connected search became lookup links where a linkable search exists.

* Ten catalogs without a keyless browser interface are plain links under **Look up elsewhere**: the `LOOKUPS` list in `public.js`. Nothing is fetched.
* Every guide entry has a status and reason in [SOURCE_COVERAGE.md](SOURCE_COVERAGE.md#annas-archive-import-list). The in-app **Source coverage** list carries the same groups.
* No scraping and no API keys in the public build. Never guess an address format: take it from provider documentation or the provider's own search form, then open it by hand.

Open items:

* Google Books' ISBN link is documented but was not tried live (robot check).
* No link yet, and could be rechecked: Russian State Library (refused the test browser), Wanfang, zjjd, KulturPass.
* Merged into `master` on 2026-12-30. Pushes to `master` can redeploy the live site.

## Testing

Commands are under [Checks](ADAPTERS.md#checks). `test_public_web.cjs` covers the links against fixtures: which appear for text and ISBN queries, their addresses, and that showing them sends no request.
