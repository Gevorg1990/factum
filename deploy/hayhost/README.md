# HayHost deployment

A push to the `hayhost` branch runs the HayHost workflow. The GitHub runner has no credentials for the site or database. It publishes the encrypted Node.js 24 package only after the production build, access tests and runtime checks pass.

The cPanel cron job runs the installed copy of `sync.sh` every five minutes. It downloads the matching package, verifies its checksum and revision, checks the media tools and queries the CMS using the private runtime configuration. Successful checks switch `current` and restart the Passenger application. The last working release remains available through `previous`. An unsuccessful check leaves the running version in place.

Use cPanel File Manager or Terminal to inspect `~/cognitio-private/sync.log`. Creating `~/cognitio-private/paused` suspends activation of new packages. Removing this marker resumes deployment. To revert a code change, revert that change on the deployment branch. The server copy of the installer is managed separately through cPanel.

Keep all keys, runtime configuration, backups and media outside the document root. The public certificate in this directory only encrypts deployment packages. The web certificate is managed by cPanel. The web server and application both require private access credentials. The existing CMS login and permissions also apply. The authenticated response header `X-Cognitio-Release` identifies the running commit.

## Search preview

The public `/robots.txt` lets crawlers see the holding page's `noindex`. The owner gate and account checks still protect the site. Only a signed-in administrator inside that gate can inspect `/sitemap.xml`. The map is built from published records and contains candidate launch URLs.

When the owner approves public access, first agree on the public pages. Update the web server, the HayHost wrapper and both Nuxt access checks for those pages and their required published data only. Keep personal data, drafts and CMS operations protected. Verify the public pages without cookies, including the final HTML, canonical URLs, status codes and removal of `noindex` only for indexable pages. Restrict the map to that same set, then permit public reads of the map, add `Sitemap: https://cognitio.am/sitemap.xml` to `robots.txt` and submit it in Google Search Console. Recheck anonymous access to private routes before announcing launch.
