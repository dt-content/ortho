ORTHO WORKSHOP — SETUP
1. Open index.html in Chrome or Edge. No npm install or external QR library download is required.
2. In your Ortho Google Sheet, open Extensions > Apps Script. Paste Code.gs (also copyable from the web app). Save.
3. Deploy > New deployment > Web app. Execute as Me; access Anyone, if permitted. Authorize and copy the /exec URL.
4. In the web app click Google Sheets, paste and save the URL, then Test Connection. This checks the deployment and initializes headers if the tab is empty.
5. Register a test attendee and verify both the Saved to Google Sheet badge and the new row in Sheet1. Remove the test row manually if needed.
6. On other organizer browsers configure the endpoint again. Each browser retains its own local ledger. Use Records > Export CSV for a local backup.

Important: QR codes contain the same resource URL, not a unique access credential. The raw URL is not visibly printed, but can be decoded from any QR or read from HTML source. Google Drive sharing permissions control actual access. The app is designed for an organizer-controlled device. Public deployment requires a secured backend, authorization, anti-abuse controls and a privacy/retention policy. Local records are not encrypted. The spreadsheet and Apps Script deployment must be configured and verified by the organizer. No live test data was written during creation.
