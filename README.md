# Bibliotheca Solis

<img src="sol/icon.svg" width="72" alt="Lapis Philosophorum">

Search public catalogs from the browser and open files directly at their providers. Internet Archive and Zenodo are selected initially. Choose more catalogs under **Sources**. The standalone frontend requires no account, relay or API key.

**[Deploy the static frontend on Vercel](WEB.md#vercel-static-hosting)** · Import the repository root as **Other**. The included configuration builds only the public site.

**Source preview.** The companion **Discover** view can search selected peer catalogs. Run `python3 demo_peers.py` and open the printed local address to try two synthetic peers. These views show that optional catalog demo. The standalone web frontend below searches public providers.

<p align="center">
<a href="docs/tour/bibliotheca-desktop.webp"><img src="docs/tour/bibliotheca-desktop.webp" alt="Discover results from two synthetic peer catalogs" width="75%"></a>
<a href="docs/tour/bibliotheca-mobile.webp"><img src="docs/tour/bibliotheca-mobile.webp" alt="Catalog discovery at phone width" width="21%"></a>
</p>

## Run the web frontend

Use Python 3.11 or newer. From this directory run

```sh
python3 -B -S solis_web.py
```

Open <http://127.0.0.1:8788/>. Try **Jane Austen** and enable **Show covers** for provider thumbnails. Searches go directly to selected providers on submission. For private offline metadata lookup add `--local-cache` and enable **Keep results for 24 hours**.

Build the portable source package with `python3 package_web.py bibliotheca-solis-web.zip`. See [web hosting and privacy](WEB.md), [source coverage](SOURCE_COVERAGE.md), [peer catalogs](PEERS.md), [local metadata](BIBLIOTHECA.md) and [adapter development and tests](ADAPTERS.md).

## Sol compatibility

The separate Sol reader retains the `thoth` application ID, executable, action prefix, routes and data paths. Installing it into a profile with Thoth can replace that app. Use a disposable profile for development. Running the web frontend requires no installation and leaves existing libraries alone. Paired Sol uses its existing network policy and supports selected offline snapshots.

## Origin and licensing

This independent source snapshot derives from [apv022/thoth at 8923091](https://github.com/apv022/thoth/tree/892309149e5a53fba31270fa8c32e83f8a080164). Code remains under [AGPL v3](LICENSE). This distribution starts a fresh history, updates packaging references and omits release workflows, the historical library, study seeds and collection-dependent tests. Source ledgers are empty. No book files are bundled.

* [Lapis Philosophorum](sol/ICON-LICENSE.txt) is the original geometric mark. [Image credits](WEB.md#credits) identify the public-domain e-rara title page and holding institution.
* The Sol starter catalog contains one metadata example for [Plato’s Republic, translated by Benjamin Jowett](https://www.gutenberg.org/ebooks/1497). The upstream checksum identifies one specific EPUB revision. The public website does not use this catalog.
* [Open metadata](samples/open-catalog.json) includes two CC0 work records with citations. The other JSON samples are fictional operator fixtures. The [demo](PEERS.md) uses original CC0 covers and short texts.

Keep private catalogs, credentials and personal files outside the checkout. File and artwork licenses are independent of bibliographic metadata.
