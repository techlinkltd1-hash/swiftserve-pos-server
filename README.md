# SwiftServe POS — Local Server Version

This version runs on a computer inside the restaurant. Every phone and tablet on the same Wi-Fi connects to it and shares the same orders, bills, menu, stock and users — live. No monthly fee, and no internet needed — only the Wi-Fi in the restaurant.

## What you need
- A computer in the restaurant (Windows, Mac or Linux) that stays ON while the restaurant is open.
- Node.js (free, one-time install) — download the LTS version from https://nodejs.org and install it.
- All the devices on the same Wi-Fi as that computer.

## Start it (first time)
1. Copy this whole folder onto the restaurant computer.
2. Open a terminal in this folder:
   - Windows: open the folder, click the address bar, type `powershell`, press Enter.
   - Mac: right-click the folder → New Terminal at Folder.
3. Run: `npm install` (once — downloads the one piece the server needs).
4. Run: `node server.js` — or on Windows, double-click `start.bat`.
   You will see: `SwiftServe POS server running on http://localhost:3000`
5. On that same computer, open a browser and go to http://localhost:3000 — sign in with the demo PINs (Admin 1234, Manager 2222, Kitchen 3333, Bar 4444, Lounge 5555). Change the PINs under Users & access.

## Connect the phones and tablets
1. Find the computer's address on the Wi-Fi:
   - Windows: in the terminal, run `ipconfig` and look for "IPv4 Address" (something like 192.168.1.5).
   - Mac: System Settings → Wi-Fi → click the connected network → IP address.
2. On each phone or tablet, open the browser and go to http://192.168.1.5:3000 (use YOUR address, keep the `:3000`).
3. Each person signs in with their own name and PIN. An order taken on one phone appears on the Admin's screen and on the Kitchen, Bar and Lounge screens straight away.

## How it works
- All the data (orders, sales, menu, stock, users) is saved in `data.json` in this folder. Back that file up from time to time (copy it somewhere safe) — it is the restaurant's whole record.
- The first time the server starts, it fills itself with the same demo data as the demo link (Mama's Kitchen menu, two live orders, today's earlier sales). The Admin can edit or delete items from the app. To start over from the demo, stop the server, delete `data.json`, and start it again.
- If the server computer is switched off or the Wi-Fi drops, the phones show "Cannot reach the server" and changes will not sync — switch the computer or Wi-Fi back on and they sync again.
- Everyone must sign in again if the server is restarted.
- This version has NO trial timer — it is the version a restaurant owns after buying it. The demo link (GitHub Pages) still has the 120-minute trial.
- PINs are stored scrambled (hashed) on the server — nobody can read them from the files. When the Admin renames a user, re-enter that user's PIN too, or they will not be able to sign in.
- The app opens in the phone's browser. On the server computer itself (http://localhost:3000) it can be installed as an app; on phones over the Wi-Fi, use the browser — the install prompt only works on secure connections, and a local Wi-Fi address is not one. A shortcut can still be added from the browser menu ("Add to Home screen").

## If something goes wrong
- "Cannot reach the server" on a phone: check the phone is on the same Wi-Fi, the computer is on, the server is running (the terminal shows the message), and the address is right.
- Port 3000 already in use: stop the other copy, or start with a different port — `PORT=4000 node server.js` (Windows PowerShell: `$env:PORT=4000; node server.js`) — and use `:4000` in the address.
- The app file itself (`index.html`) also works on its own without the server, exactly like the demo link — one device only, no sharing.
