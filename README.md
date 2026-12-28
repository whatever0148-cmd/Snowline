# Snowline

[Open the live demo](https://whatever0148-cmd.github.io/Snowline/)

![The Snowline interface](preview.jpg)

Snowline is a private, offline rehearsal for recurring winter rides to cancer appointments. It answers a practical question. If a driver cancels, who can still take the passenger home after a variable pickup time?

## Run the example

1. Keep index.html, style.css, snow.svg, planner.js and app.js together. Open index.html in a current browser. No server, account or installation is needed.
2. Start on Week 1. There are two possible pairs. Both rely on Robin for the ride home.
3. Under Unavailable helpers, select Robin. Birch can still drive to the clinic. Cedar is available until 13:30, which leaves the last 15 minutes uncovered.
4. Open Edit visit & helpers. For the fictional scenario, change Cedar’s Until time to 13:45 and save. Birch and Cedar now form one possible pair. This edit represents a new commitment that would need confirmation.
5. Block Ridge. Both legs disappear. Clear disruptions to see all four pairs after the change. Pick a pair to see whether another pair uses entirely different drivers.
6. Select Print call sheet to print the current week or use the browser’s PDF option. The sheet also prints when a ride is missing. Gaps are marked UNFILLED.
7. Select Week 2 to rehearse a different appointment. Weeks are independent. The editor can replace all three schedules together while keeping each week's disruptions. Reset all weeks restores the original example.

Use Tab to move between controls, Space to toggle a cancellation, arrow keys to choose a pair and Escape to close the editor. Time controls follow browser settings. The timetable uses a 24-hour clock.

## How the calculation works

All times are integer minutes within one local day. Each helper has one continuous availability interval, one route and a passenger seat count excluding the driver.

- Leg duration equals drive time plus snow delay. Both routes use the same estimate.
- The outbound trip ends exactly 15 minutes before the appointment. This is a fixed planning assumption. The helper must cover the whole trip from departure to arrival.
- The return helper must be available continuously from the earliest possible pickup until the latest pickup plus the drive and delay. Endpoint equality counts. A helper who is free for only the first pickup does not qualify.
- A cancellation removes one helper from both legs. A route closure removes everyone assigned to it. Seat capacity must cover the entire passenger group on each leg.
- The solver lists every ordered combination of an eligible outbound helper and an eligible return helper. The same helper can cover both legs by staying nearby. A separate backup shares neither helper with the selected pair. A route closure can still affect both pairs.
- The cancellation table removes each helper in turn while keeping the other disruptions in place. The first available pair is selected when the prior choice stops working. The selection sets call order only.

## Development and checks

OpenAI Codex modelled the return window before building the timetable. The first example uses two outbound options and one return option to expose the difference between a pair count and a backup. A separate solver in test.js checks each minute of travel at every possible pickup time for the sample data. The UI check led to surfacing the 15-minute shortfall beside the warning and keeping the fictional example label visible on small screens.

Run `node --test test.js` from this directory with Node 24. Eight tests passed. The minute-by-minute reference checked 18,432 ordered candidates across 1,152 scenarios. It combined six delay settings, three seat requirements, four route states and sixteen cancellation states. It agreed with the planner in every scenario. These are synthetic software checks.

Desktop and phone layouts were checked in an isolated WebKit view. The check exercised cancellation, time editing, week switching, route closure and print styling. Screenshots are in checks/ in the development folder. Physical printing, assistive technology use and real-world rides were not tested.

## Boundaries and privacy

Only fictional examples belong here. The four aliases are fixed. There are no fields for personal identifiers, addresses, phone numbers or medical records. The app makes no network requests and uses no application storage. Reload clears changes. Printouts, PDF files and browser form restoration remain outside the app's control.

Each week represents one visit. The model assumes helpers can already be at their pickup points, uses no live road data and allows no detours, extra stops, overnight trips or driver changes within a leg. It cannot verify a commitment, book transport, predict conditions or advise on care.

## Credits

Muhammad Ahmad set the campaign and design quality goals. OpenAI Codex developed the concept, designed the interface and original winter illustration, wrote the implementation, created and ran the tests, and produced the documentation and demo materials. The app uses native browser features and system fonts. No outside data, stock art, libraries or AI services are used at runtime.
