# Recognition and passports

## Facilitate a session

Open Session Summary from a file, the in-game menu, the training milestone or full completion. The list stays in roster order. Expand Opportunities for the next activity to see who has yet to take a responding or acting turn. History shows completed activities and roles. Use Correct Participation to reassign a completed cast or change puzzle participants, then Save corrections. Inactive participants can be included in corrections. No replay is required.

During a scenario or debrief, open **Passports → View Passport**. Back or Escape returns to the list so you can open the next passport. The same applies to Show QR Code. Passport images and text alternatives show responding RA, acting and puzzle counts. The combined turn count remains in Session Summary and the CSV.

## Recognize discussion contributions

1. Complete the activity and confirm the cast. Open **Passports → Award Badges** on the debrief. For earlier activities, choose **Session Summary → Award Badges** and pick a completed activity by badge name and ID.
2. Select everyone who contributed to that discussion. Inactive participants remain available for corrections. People who earned the badge through an assigned turn are already checked and locked.
3. Select **Save badges**. To undo a discussion award, reopen the activity here, clear the name and save. Cancel discards changes.

The control appears with a roster and a completed activity that has an enabled badge. Check **Options → Digital badges → Activity badges** if needed. History identifies discussion contributions. A person can hold one copy of each activity badge. These awards leave assigned turns, achievements, door selection and floor progress unchanged. To correct an assigned turn, use Correct Participation.

## Exports

The summary offers a CSV participation export with separate columns for activity badges, achievements and discussion contributions, individual passport views and Download All Passports. The ZIP contains one PNG per person including inactive people. Sanitized filenames and numbered suffixes distinguish duplicates. Individual views offer PNG and single-page PDF downloads. The PDF embeds a high-resolution image. A text alternative on the web canvas names the participant, counts and earned items. The book includes the save name and local session date. Before first play it uses today's date. Empty outlines are space for future badges.

## Reviewed badges

Codes 1–24 use the updated neutral activity labels, and 25–30 use the new achievement artwork with the same thresholds. Older snapshots can show the new artwork. A3+ shares code 23. The snapshot excludes role dialogue, story titles, staff lists, communication choices and draft edits. The QR code is solely for viewing recognition. Program Precipice uses a fictional attendance method with no scan.

## QR snapshots

1. Open Show QR Code for one participant. Check the displayed name before inviting them to scan. The code itself is also a link.
2. A phone opens passport.html with a #p= fragment. It needs access to the hosted site, but no facilitator storage or sign-in. The page offers Download Image and Download PDF.
3. Show a new code after any award, correction or name change. Existing snapshots do not update automatically.

Anyone with a link can read or change its contents. Links are encoded, **not encrypted**. Treat them and downloads as personal information. The fragment contains only a format version, display name, palette index, session date, three role counts and numeric badge codes. The mobile view uses a generic session label so that the file name and any identifying notes in it stay local. There is no roster, internal participant ID, activity text, evaluation or dialogue in the payload. No external QR service is contacted. A local preview address such as 127.0.0.1 only works on that same computer.

Options controls direct downloads and QR generation separately. Turn off both if participants should not retrieve a copy. Disabling new codes cannot revoke existing links. The download buttons on a previously shared mobile link remain available. The global qrEnabled switch, title and paper, ink, accent and border colors are in config/passports.json. Keep badge code numbers and color positions stable so old links remain meaningful.

## Local libraries

No install or build is required on Pages. The following production files are bundled under vendor, with their MIT notices. The QR module retains its author header. JSZip is used under its MIT option.

- qrcode-generator 2.0.4, qr.js, [license](../vendor/qr-LICENSE.md). QR Code is a registered trademark of DENSO WAVE INCORPORATED.
- pdf-lib 1.17.1, pdf-lib.esm.min.js, [license](../vendor/pdf-lib-LICENSE.md).
- JSZip 3.10.1, jszip.min.js, [license](../vendor/jszip-LICENSE.md).

The separate jsQR decoder is used only by the optional developer test.
