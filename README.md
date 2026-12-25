# Fuel Prices in Spain

The cheapest petrol 95 and LPG around you, on a [TRMNL](https://trmnl.com) screen. Every marker on the map is the price itself.

![Map of Madrid where the markers are fuel prices, with the best petrol and LPG on the left](docs/preview.png)

Black is petrol and white is LPG. The left side has the best price of each, where it is, the usual price in the
area (the median) and how that changed in 7 days.

## Install

1. Zip the files of `src/`, with no folder inside: `(cd src && zip ../plugin.zip *)`
2. In TRMNL open **Plugins**, **Private Plugin**, **Import new**, and choose the zip.
3. Choose a province. Add your address and a radius if you only want stations around it.

The screen is in Spanish. Your address stays in your TRMNL settings: the Ministry only gets the province.


## How it works

There is no server and no key. TRMNL asks the open data service of the Spanish Ministry for the prices of one
province, today and 7 days ago. `src/transform.js` picks the stations and `src/shared.liquid` draws the map.
Members-only stations are left out. If the Ministry does not answer, the last screen stays.

## Development

You need Docker. The official preview tool is [trmnlp](https://github.com/usetrmnl/trmnlp).

```sh
docker run --rm -it -p 4567:4567 -v "$PWD:/plugin" trmnl/trmnlp serve   # http://localhost:4567
docker run --rm -v "$PWD:/plugin" trmnl/trmnlp lint
node --test                    # picking, distances and changes
./tools/check-public.sh      # no address, mail or key in the files
```

## Credits

Prices from the [Ministry's fuel service](https://energia.serviciosmin.gob.es/ServiciosRESTCarburantes/PreciosCarburantes/help).
Map © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, served by TRMNL.
This project is not related to any of them. Code under the [MIT license](LICENSE).
