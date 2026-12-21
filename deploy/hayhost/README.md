# HayHost deployment

A push to the `hayhost` branch runs the HayHost workflow. The GitHub runner has no credentials for the site or database. It publishes the encrypted Node.js 24 package only after the production build, access tests and runtime checks pass.

The cPanel cron job runs the installed copy of `sync.sh` every five minutes. It downloads the matching package, verifies its checksum and revision, checks the media tools and queries the CMS using the private runtime configuration. Successful checks switch `current` and restart the Passenger application. The last working release remains available through `previous`. An unsuccessful check leaves the running version in place.

Use cPanel File Manager or Terminal to inspect `~/cognitio-private/sync.log`. Creating `~/cognitio-private/paused` suspends activation of new packages. Removing this marker resumes deployment. To revert a code change, revert that change on the deployment branch. The server copy of the installer is managed separately through cPanel.

Keep all keys, runtime configuration, backups and media outside the document root. The public certificate in this directory only encrypts deployment packages. The web certificate is managed by cPanel. The web server and application both require private access credentials. The existing CMS login and permissions also apply. The authenticated response header `X-Cognitio-Release` identifies the running commit.

## Search during prelaunch

Visitors and crawlers receive the same Armenian “Շուտով” page at `https://cognitio.am/`. Only this page appears in the anonymous sitemap linked from `/robots.txt`. A small allowlist serves its icons, social image and a single public IndexNow proof file. Submit only the canonical home URL during prelaunch. Internal pages retain noindex, and the owner and account checks remain in place. Signed-in admins behind the owner gate can still inspect the separate launch sitemap on the same route. Never cache the two responses together.

When the public catalog launches, keep the Google verification tag from `soon.html` in the public home page head. Update the wrapper, the Nuxt route and API checks, and the public sitemap together. Test the anonymous canonical URLs, access to private pages and drafts, and the actual search engine reports before announcing launch.
