# HayHost deployment

A push to the `hayhost` branch runs the HayHost workflow. The GitHub runner has no credentials for the site or database. It publishes the encrypted Node.js 24 package only after the production build, access tests and runtime checks pass.

The cPanel cron job runs the installed copy of `sync.sh` every five minutes. It downloads the matching package, verifies its checksum and revision, checks the media tools and queries the CMS using the private runtime configuration. Successful checks switch `current` and restart the Passenger application. The last working release remains available through `previous`. An unsuccessful check leaves the running version in place.

Use cPanel File Manager or Terminal to inspect `~/cognitio-private/sync.log`. Creating `~/cognitio-private/paused` suspends activation of new packages. Removing this marker resumes deployment. To revert a code change, revert that change on the deployment branch. The server copy of the installer is managed separately through cPanel.

Keep all keys, runtime configuration, backups and media outside the document root. The public certificate in this directory only encrypts deployment packages. The web certificate is managed by cPanel. The web server and application both require private access credentials. The existing CMS login and permissions also apply. The authenticated response header `X-Cognitio-Release` identifies the running commit.
