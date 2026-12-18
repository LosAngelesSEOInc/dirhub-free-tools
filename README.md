# DirHub Free Tools for Business Listings

**Live tools:** https://dirhub.dev/tools

Three small, free tools for anyone who manages business listings and citations, from [DirHub](https://dirhub.dev) by [Los Angeles SEO®](https://losangelesseoinc.com), an SEO agency in Los Angeles since 2013. We use them ourselves when we build directory listings for clients.

![DirHub free tools for business listings](banner.png)

| Tool | What it does | Live version |
|---|---|---|
| **NAP Consistency Checker** | Compares your business name, address and phone across directories and labels each field: exact, same but different format, extra words in name, suite missing, different ZIP, mismatch or missing. Gives a consistency score and a CSV export. | [Open](https://dirhub.dev/tools/nap-consistency-checker) |
| **Directory Checker** | Nine questions about any business directory, two of them deal-breakers (payment to finish, listing removed without a subscription). Returns a verdict: worth listing, low priority or skip it, with the reasons. Includes a one-click Google indexing check. | [Open](https://dirhub.dev/tools/directory-checker) |
| **Listing Description Fitter** | Write one business description and get versions for 80, 160, 250, 500 and 750 characters, plus a custom limit. Keeps whole sentences where possible, never cuts mid-word, and warns about links, emails, phone numbers, ALL CAPS, emoji and repeated keywords. | [Open](https://dirhub.dev/tools/listing-description-fitter) |

## Screenshots

### NAP Consistency Checker
![NAP Consistency Checker](screenshots/nap-consistency-checker.png)

### Directory Checker
![Directory Checker](screenshots/directory-checker.png)

### Listing Description Fitter
![Listing Description Fitter](screenshots/listing-description-fitter.png)

## How the NAP check works

Addresses and names are normalized before they are compared, so these count as the same:

- `St` / `Street`, `Ave` / `Avenue`, `Blvd` / `Boulevard`, `Ste` / `Suite` / `#`, `N` / `North` and other common abbreviations
- State names and codes (`California` / `CA`), ZIP+4 and 5-digit ZIP codes, a trailing `USA`
- Phone formats: `(310) 555-0100`, `310-555-0100`, `+1 310 555 0100`
- Business names with or without `Inc`, `LLC`, `Co` and with `&` or `and`

A business name that contains your official name plus more words is flagged as **Extra words in name**, which usually means keywords were added to the name.

## Run it yourself

No build step and no dependencies. Download the repository and open `index.html`, or put `tools.css`, `tools.js` and one of the tool pages on any site.

Everything runs in the browser: no server calls, no cookies, no tracking, nothing stored.

## More from Los Angeles SEO®

- [Schema Markup Generator](https://github.com/LosAngelesSEOInc/schema-markup-generator)
- [UTM Builder for GA4](https://github.com/LosAngelesSEOInc/utm-builder)
- Insights on listings, trust and AI visibility: https://dirhub.dev/insights

## License

MIT, see [LICENSE](LICENSE). Los Angeles SEO® is a registered trademark of Los Angeles SEO Inc.
