# Handoff

Read [AGENTS.md](AGENTS.md) first. This page says where the work stands so any person or agent can pick it up.

## Lookup links from the import list (2026-12-30)

Every catalog named in Anna's Archive's data import guide was reviewed. The lawful ones without a connected search became lookup links where a linkable search exists.

* Ten catalogs without a keyless browser interface are plain links under **Look up elsewhere**: the `LOOKUPS` list in `public.js`. Nothing is fetched.
* Every guide entry has a status and reason in [SOURCE_COVERAGE.md](SOURCE_COVERAGE.md#annas-archive-import-list). The in-app **Source coverage** list carries the same groups.
* Shadow libraries, their dumps, Anna's Archive itself and unlicensed DuXiu copies stay **Not connected**. Do not add them, search them, link to them or import from them.
* No scraping and no API keys in the public build. Never guess an address format: take it from provider documentation or the provider's own search form, then open it by hand.

Open items:

* Google Books' ISBN link is documented but was not tried live (robot check).
* No link yet, and could be rechecked: Russian State Library (refused the test browser), Wanfang, zjjd, KulturPass.
* The work is on its own branch. `master` may redeploy the live site, so the owner merges after a look.

## Testing

Commands are under [Checks](ADAPTERS.md#checks). `test_public_web.cjs` covers the links against fixtures: which appear for text and ISBN queries, their addresses, and that showing them sends no request.
