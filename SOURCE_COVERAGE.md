# Catalog sources

The [web frontend](WEB.md) has 14 selectable searches and lookups, plus 10 plain links to other catalogs. Some share an index. The inventory below records collection names separately from their connection status.

## Browser interfaces

| Source | Live route and scope | File availability |
| --- | --- | --- |
| [Internet Archive](https://archive.org/developers/search.html) | Advanced Search for open text items, then [item metadata](https://archive.org/developers/md-read.html) on opening | Listed PDF, EPUB and TXT where access and license checks pass |
| [Zenodo](https://developers.zenodo.org/#records) | Guest search of published open works, [metadata and license policy](https://about.zenodo.org/policies/) | Same-record PDF, EPUB or TXT with an accepted open license |
| [Open Library](https://openlibrary.org/dev/docs/api/search) | Work facts, [direct cover images](https://openlibrary.org/dev/docs/api/covers) and borrowing flags | Reference or lending information |
| [DOAJ](https://doaj.org/api/v4/docs) | Article search, [CC0 metadata](https://doaj.org/terms/) | Article reference |
| [Crossref](https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/) | Public bibliographic works queries | DOI reference |
| [OpenAlex](https://help.openalex.org/api/authentication/) | First public results page, subject to the shared keyless IP quota | Work reference |
| [HathiTrust](https://www.hathitrust.org/member-libraries/resources-for-librarians/data-resources/bibliographic-api/) | ISBN, OCLC, LCCN, ISSN, HT record number or HTID. Requires pd and full view | Holding reference |
| [e-rara](https://www.e-rara.ch/wiki/apiinfo) | Lookup by DOI through [DataCite](https://support.datacite.org/docs/api-get-doi), restricted to the ethz.e-rara client | Reference only. The separately featured 1617 edition includes an institutional PDF link |
| [Project Gutenberg](https://www.gutenberg.org/help/bibliographic_record.html) | Internet Archive Advanced Search, Gutenberg collection and matching external identifier | Edition page at Gutenberg, reference only |
| [OpenStax](https://openstax.org/subjects) | Public [books CMS](https://openstax.org/apps/cms/api/v2/pages/?type=books.Book&limit=1), live titles only | Listed open PDFs at the publisher when license and access fields match |
| [arXiv](https://info.arxiv.org/help/api/user-manual.html) | [OpenAlex repository location](https://openalex.org/S4306400194) | arXiv abstract, plus a PDF for an open location with matching identifier and listed CC license |
| [Europe PMC](https://europepmc.org/RestfulWebService) | Title search restricted to open access articles with a PMCID | Reference only |
| [DOAB](https://www.doabooks.org/) | [OpenAlex repository location](https://openalex.org/S4306400539) | Stable repository handle or OpenAlex reference |
| [OAPEN](https://www.oapen.org/) | [OpenAlex repository location](https://openalex.org/S4306402535) | Stable repository handle or OpenAlex reference |
| Operator endpoints | Up to four reviewed origins in [the v1 protocol](ADAPTERS.md) | Per-record provider offer |

Internet Archive and Zenodo are checked initially. The others require selection. Check the UI for unavailable sources. The app never claims full provider counts. A listing can change between search and navigation. The metadata license does not grant rights to a book, cover or file.

The arXiv Atom service returned no cross-origin read header in our browser compatibility check. The DOAB and OAPEN repository searches use [OpenAlex location filters](https://developers.openalex.org/) and share its keyless quota with arXiv and general OpenAlex search. These indexes can have gaps and lag the original repositories. The OpenStax CMS response format may change. Wikisource and Wikidata searches returned HTTP 403 from the test environment. No Wikimedia search connector is configured. The two Wikidata citations in the sample are local metadata.

[Open Library’s official bulk metadata page](https://openlibrary.org/developers/dumps) also lists torrent distribution. That is an operator transport option, outside normal browser search. This app does not ingest those dumps or participate in swarms.

## Lookup links

**Look up elsewhere** turns the query into links on other catalogs. These are reference links, not integrations: the app sends nothing until a reader opens one, reads nothing back and shows none of their records or files. Each opens without an opener or referrer. No key is used and no page is scraped. Checked in a browser without signing in on 2026-12-30 unless stated.

| Catalog | Address | Offered for | Source of the address and limits |
| --- | --- | --- | --- |
| [WorldCat](https://www.worldcat.org/) | `www.worldcat.org/search?q=` | Any query | OCLC help documents it. It redirects to `search.worldcat.org`, which asks visitors to accept OCLC's terms |
| [Google Books](https://books.google.com/) | `books.google.com/books?vid=ISBN` | ISBN | [Documented static link](https://developers.google.com/books/docs/static-links). **Not tried live**: Google showed the test browser a robot check |
| [ISBNdb](https://isbndb.com/) | `isbndb.com/book/` | ISBN | The site's own book address. Basic facts show without an account, the rest asks for one |
| [Goodreads](https://www.goodreads.com/) | `goodreads.com/search?q=` | Any query | The site's search form |
| [OverDrive / Libby](https://www.overdrive.com/) | `overdrive.com/search?q=` | Any query | The site's search page. Borrowing needs a library card |
| [ISBN register](https://grp.isbn-international.org/) | `grp.isbn-international.org/search/piid_solr?keys=` | Anything but an ISBN | The site's search box. It finds publishers and prefixes, not single books |
| [Bloomsbury Collections](https://www.bloomsburycollections.com/) | `bloomsburycollections.com/search-results?any=` | Any query | The site's search form |
| [Taiwan eBook](https://taiwanebook.ncl.edu.tw/) | `taiwanebook.ncl.edu.tw/en/search/all/` | Queries without `/` | The site's search box. Slow to load |
| [SKLIB](https://www.sklib.cn/) | `sklib.cn/booklib/search` | Any query | The site's search form. Reading needs access |
| [iRead eBooks](https://www.airitibooks.com/) | `airitibooks.com/Search/SearchResult` | Any query | The site's search box. Reading needs access |

A provider can change or withdraw its address at any time. Open each link by hand after changing this list.

## Anna's Archive import list

Every source named in Anna's Archive's data import guide (`data-imports/README.md`, March 2026 copy) and its `other_metadata` script, with what Bibliotheca does about it. The guide loads bulk dumps. Bibliotheca loads none of them.

| Guide entry | What it is | Status here |
| --- | --- | --- |
| openlib | Open Library | Connected search |
| aa_various, ia2 | Internet Archive metadata and lending-collection files | Open text search only. No controlled digital lending |
| hathitrust | HathiTrust | Connected lookup, public-domain full view only |
| worldcat | WorldCat | Lookup link |
| gbooks | Google Books | Lookup link (ISBN) |
| pilimi_isbndb | ISBNdb | Lookup link (ISBN) |
| goodreads | Goodreads | Lookup link |
| libby | Libby and OverDrive | Lookup link |
| isbngrp | International ISBN register | Lookup link |
| bloomsbury | Bloomsbury | Lookup link |
| huawen_library | Taiwan eBook | Lookup link |
| sklib | China Social Science Library | Lookup link |
| airitibooks | Airiti iRead eBooks | Lookup link |
| twlibrary | National Central Library of Taiwan | No link: the rare-book search is a form post with no address. Anna's copy is not the library's |
| ptpress | Posts and Telecom Press | No link: the search does not change the address |
| sciencereading | Science Press reading library | No link: the search is a form post |
| rgb | Russian State Library | No link: refused the test browser, address unverified |
| wanfang | Wanfang local gazetteers | No link: not verified |
| zjjd | zjjd.cn files that Anna's Archive decrypted | No link: not verified |
| kulturpass | KulturPass listings | No link: not verified |
| ebscohost | EBSCOhost eBook Index | No link: subscription service |
| cerlalc | Data leaked from CERLALC | Not connected |
| chinese_architecture | Books taken through a publisher's software flaw | Not connected |
| czech_oo42hcks | Journal spreadsheets from an upload set | Not connected: no single catalog |
| newsarch_magz | Newspaper and magazine uploads | Not connected |
| libgenrs, libgenli | Library Genesis | Not connected: shadow library |
| scihub | Sci-Hub | Not connected: shadow library |
| pilimi_zlib, zlib3 | Z-Library | Not connected: shadow library |
| nexusstc | Nexus / STC | Not connected: shadow library |
| magzdb | MagzDB | Not connected: shadow library |
| trantor | Trantor | Not connected: shadow library |
| motw | Memory of the World | Not connected: shadow library |
| shukui | Shukui | Not connected: shadow library |
| duxiu, zhizhen | DuXiu and SuperStar / Chaoxing discovery | Not connected: Anna's copies are unlicensed, and the official service is institutional |
| upload, hentai | Anna's upload and adult collections | Not connected |
| torrentsjson | Anna's Archive torrent list | Not connected. Nothing here links to or imports from Anna's Archive |

## Try an operator snapshot

The synthetic [sample](samples/node.json) is reusable for local testing. These commands create a disposable profile. The second import adds zero records.

```sh
profile="$(mktemp -d)"
python3 bibliography.py sources
python3 bibliography.py --profile "$profile" index node samples/node.json --operator demo --authorized
python3 bibliography.py --profile "$profile" index node samples/node.json --operator demo --authorized
python3 bibliography.py --profile "$profile" search Sparrow
python3 bibliography.py --profile "$profile" serve --share-node-metadata
```

Open the printed loopback address and search for Sparrow. Select the cover or title to see the operator, citation, availability claim and rights. No book is needed. For source-installed Sol, use the intended appdata profile instead. Reload the catalog after indexing. Node records participate in Sol search and edition details but never enter its reader file allowlist.

Only use metadata you may index. The operator label is supplied locally and does not verify identity. Confirm provenance and permissions out of band. The hosted mode excludes all node records unless explicitly started with `--share-node-metadata`, which exposes **every node record in the selected profile**. Use a dedicated public profile and verify display and redistribution rights first.

## Collection provenance and connections

The following names include source families reported by Anna’s Archive. The second column identifies local registry entries. A source name on a record describes provenance. Operators can supply a labeled metadata page or configure a [search endpoint](ADAPTERS.md). These routes do not register a connection to the named collection. For example, an operator can set the label on a local file and retain the original title and script. File availability is recorded separately.

| Reported family | Registry key | Connection or import status |
| --- | --- | --- |
| Library Genesis Russian fork | libgen-rs | Not connected |
| Library Genesis second fork | libgen-li | Not connected |
| LibGen scientific journal collections | sci-mag | Not connected |
| Sci-Hub | sci-hub | Not connected |
| Z-Library | z-library | Not connected |
| Z-Library Chinese collection | z-library-chinese | Not connected |
| Internet Archive and controlled digital lending | ia | Open text metadata subset. No controlled digital lending integration. |
| DuXiu and Chaoxing | duxiu-chaoxing | Not connected |
| Direct uploads | direct-uploads | Local metadata import in the browser. No file hosting. |
| MagzDB | magzdb | Not connected |
| Nexus and STC | nexus-stc | Not connected |
| HathiTrust | hathitrust | HathiFiles public-domain full-view holdings metadata subset. |
| Open Library | openlibrary | Work-level search metadata. No inferred edition ISBN or access. |
| WorldCat and OCLC | oclc | Lookup link only. Search inside the app needs provider configuration: the [WorldCat Search API](https://www.oclc.org/developer/api/oclc-apis/worldcat-search-api.en.html) requires institutional eligibility and credentials. |
| Google Books | google-books | ISBN lookup link only. Search inside the app needs provider configuration: [Volumes API](https://developers.google.com/books/docs/v1/using) requests require an API key or OAuth. See [terms](https://developers.google.com/books/terms) and [branding](https://developers.google.com/books/branding). |
| Unspecified metadata providers | other-metadata | See [the import list](#annas-archive-import-list). Lookup links only |
| Additional scholarly alternative | crossref | Selected bibliographic facts from works responses. No abstracts or full text. |
| Independent catalogs | node | Operator-provided bibliographic snapshots. No service subscription or reader identity required. |

## Accepted inputs

Replace `node` and the filename in the example with the corresponding provider key and a small local response covered by your data agreement. These are **offline parsers**, with no API keys, requests, pagination or bulk collection. Observe each provider’s current terms, attribution rules and rate limits when sourcing snapshots. These parsers use synthetic regression fixtures. The web adapters above are separate.

* **node** uses `bibliotheca-solis/node/1` and a records array. Supply title, author, edition, language, date, format and a public HTTPS bibliographic citation without credentials, query or fragment. Use the [edition contract](BIBLIOTHECA.md) for optional aliases, ISBN and DOI. Availability may be unknown (default), open or authorized. These are claims about external access, never local readability. A citation alone never creates a file action. Keep tokens, private notes and personal data out of metadata.
* **openlibrary** accepts [Search API](https://openlibrary.org/dev/docs/api/search) docs with a work key, title and optional author_name and first_publish_year. An aggregate work does not assert the language or rights of a particular edition.
* **ia** accepts [Advanced Search](https://archive.org/advancedsearch.php) response.docs. Require identifier, title, texts mediatype, explicit false access-restricted-item and a Creative Commons public domain mark, CC0 1.0, BY 4.0 or BY-SA 4.0 license URL. Missing proof rejects the batch. Rights labels are unverified provider claims.
* **hathitrust** accepts headerless [HathiFiles](https://www.hathitrust.org/member-libraries/resources-for-librarians/data-resources/hathifiles/) TSV extracts with access allow, rights pd and numeric bibliographic key. Repeated holdings of one bibliographic record collapse. Verify jurisdiction separately.
* **crossref** accepts [REST works](https://www.crossref.org/documentation/retrieve-metadata/rest-api/) message.items with DOI and title. It uses first author and issued year where available. [Metadata licensing](https://www.crossref.org/documentation/retrieve-metadata/rest-api/rest-api-metadata-license-information) does not grant rights to articles.

## Direct provider access

[The provider fixture](samples/provider.json) shows three synthetic editions. The reserved host provider.example has no live service. Browser tests intercept it with an original CC0 text and synthetic landing pages. To inspect these controls locally, use a fresh disposable profile.

```sh
demo="$(mktemp -d)"
python3 bibliography.py --profile "$demo" index node samples/provider.json --operator demo --authorized --allow-provider provider.example
python3 bibliography.py --profile "$demo" serve --share-node-metadata
```

For real catalogs, verify provider authorization, file rights and public URLs independently before approving an exact host. Repeat `--allow-provider HOST` for additional providers. No host approval is taken from the snapshot. Only plain HTTPS paths are accepted. Credentials, query strings, nonstandard ports, fragments and traversal are rejected. Use stable, public, provider-controlled endpoints. Never include signed URLs, private tokens or unverified file links.

| Optional access kind | What the reader sees | Required evidence |
| --- | --- | --- |
| download | Download TXT, PDF or EPUB | Approved URL with matching extension, media of txt, pdf or epub, nonempty rights statement, and availability set to authorized or open |
| lend | Check borrowing options | Approved provider lending page. No assumption of borrower eligibility |
| reference | View provider record | Approved bibliographic landing page. No file offer |

The supported provider response adapters generate reference actions from identifiers on fixed provider domains. They never infer a download from a rights flag. Operator snapshots without access fields remain informational. Use a separate public profile when sharing, as provider URLs are visible to every reader of that profile.

The browser opens the external site directly after a click, without sending a referrer or retaining an opener. Bibliotheca neither probes the endpoint nor transfers file bytes. The destination controls redirects, authentication, whether the file opens or saves, and any subsequent data collection. Provider claims and availability can change. Test every approved endpoint yourself before offering it to readers.

## Limits and backup

Each snapshot is limited to 4 MiB and 500 rows. Each profile has a separate 500-record node index in node-index.sqlite3 and a 500-record public CC0 sidecar. Neither cap describes the local reading library. Imports are atomic and additive. Matching identifiers and fingerprints use the existing edition checks. The first record retains its attribution and availability on duplicate import. Conflicting identity fields abort the batch. Separate catalogs can still describe the same work. This is not a global union catalog.

Keep original authorized snapshots, operator names and provider keys for offline replay into a fresh profile. Rebuild in a new profile for corrections or withdrawals. No background sync runs. The public export and Nostr signing paths read only the CC0 database. Node permissions never convert into a CC0 declaration. No metadata licenses confer file or artwork rights.
