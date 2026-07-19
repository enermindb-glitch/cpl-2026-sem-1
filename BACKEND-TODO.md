# Backend status

The Apps Script backend for everything below is now implemented in
`../apps-script/code.gs` (paired with this frontend) — see that
project's header comment for one-time setup, and
`../apps-script/SETUP-ADMIN.md` for the admin dashboard specifically.

## What's implemented there

- **`login`** — single action, checks `Player_Profiles`,
  `Team_Registrations`, `Referees`, and `Officials` in turn and returns
  `accountType` + `subtitle` + `cplNumber` so `my-profile.html` can
  render the right card for whichever type signed in.
- **`registerTeam` / `registerReferee` / `registerOfficial`** — all
  three now accept and hash a `password` field the same way
  `registerPlayer` always did; referee/official also accept an optional
  `photoBase64` and upload it to a dedicated Drive folder.
- **CPL numbers for referees/officials** — `Referees` and `Officials`
  both got a `CPL_Number` column. Approving one (via the admin
  dashboard's Approve action, or by hand-editing `Status` to `Active`
  in the Sheet with the installable `onEditTrigger` set up) assigns
  `REF-2026-0001` / `OFC-2026-0001` style numbers, the same way player
  numbers already worked. `verifyCpl` checks all three tables now, so
  referee/official QR cards work end-to-end.
- **`verifyCpl`** returns a generic `subtitle` field (Team for players,
  "Referee" / the official's Role otherwise) — `verify.js` already
  reads this first and falls back to `team` if a subtitle is missing.

## Known, intentional limitation

`Referees` and `Officials` still store one free-text `Contact` column
(phone *or* email) rather than a dedicated `Email` column. `login` and
`my-profile.js`'s lookup both match the signed-in email against that
`Contact` field — this works fine for anyone who registered with an
email address there, but someone who entered a phone number as their
Contact can't log in with an email at all. If that matters for your
league, add a dedicated `Email` column to both tabs and update
`handleLogin_` / `renderRefereeOrOfficialProfile` to match on it
instead — both are small, isolated changes.

## Everything else

Mobile nav, responsive CSS, the pending-profile guard on
`players.html`/`team.html`/`player.html`, and the referee/officials
card-grid layout are all frontend-only and need nothing from the
backend.
