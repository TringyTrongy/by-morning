# By morning

Leave any station in India tonight. Where could you wake up?

**[Pick a station](https://tringytrongy.github.io/by-morning/)** · works on a phone, no install · nothing leaves your device

![Black lines run out from Chennai overnight, then the marker is dragged north and the map changes with it](media/by-morning.gif)

- **Drag the marker** and the whole country is searched again as you move.
- **Move the clock** to see how far you could be by any hour, up to a day.
- **Tap a place**, or search for it with **To**, to read the trains that take you there.
- **Read the list** under the map if you would rather have words than dots.

> **The timetable is from 2016.** Don't catch a train with this. Use the railway's own enquiry service.

There is no border or coast on the map. It is only the stations.

## How it works

The page holds 4,979 trains and 7,649 stations in about 0.6 MB. `src/rail.js` lays out every hop between two stops through the week, in order of departure: 590,108 of them. To answer one question it reads one day of that list, in order, and keeps the earliest arrival at each station. This is the connection scan algorithm. It takes about 5 ms on my PC.

Most trains pass far more stations than they stop at. The data marks these with no halt time, so I use them to draw the route and never as a place to get off.

| Check (`npm test`) | Result |
|---|---|
| Fast search against a slow one that tries every train until nothing improves, four starts | same at every station |
| Every journey from Chennai on a Friday night | right order, 20 minutes to change, trains that stop there and run that day |
| Saturday night into Sunday | carries over |
| Newer and older names, such as Bengaluru, Prayagraj, Madras | lead to the right station |
| Long hops in the data | none faster than 162 km/h |

## Limits

- **It is 2016.** Trains have been added, renamed and retimed since. There is no Vande Bharat.
- Every train is on time and has a seat for you.
- 20 minutes to change trains is my choice. Two stations in one city count as separate places, with no walk or bus between them.
- About 160 stations had no position, or a wrong one. I placed them using the trains on either side.
- Special trains are left out, because they ran only on some dates and the data does not say which. I also dropped a few trains with impossible times. Some others have gaps in their records, up to 900 km. They still count, but I draw no line across a gap.
- Local trains are only partly covered, so big cities look thinner than they are.

## Run it

```sh
node serve.js     # http://localhost:4178
npm test          # Node 20 or later, no dependencies
```

`tools/clean.py` and `tools/pack.py` turn the source files into `data/`.

## Data

- Timetable and stations: [DataMeet, Indian Railways](https://github.com/datameet/railways), CC0
- The same timetable with running days: [Indian Railway Data](https://github.com/prasenjit-27/Indian-Railway-Data) by prasenjit-27, MIT. This is the copy I used.

The method is from J. Dibbelt, T. Pajor, B. Strasser and D. Wagner, [Connection Scan Algorithm](https://arxiv.org/abs/1703.05997).

Type is Anek Latin, under the OFL. Code is MIT. Built with Claude Code.
