# wolfmd

WhatsApp native markdown tables for
[wolfsocket](https://www.npmjs.com/package/wolfsocket). No `eval`, no
string-table obfuscation — every line is plain, readable JavaScript you can
audit in under five minutes.

One thing, done well: **native tables** — the `tabletest` way. Baileys
renders the markdown as a real WhatsApp table (rich-response), with a title
above it.

## Install

```bash
npm install wolfmd wolfsocket
```

## Native table

```js
import { sendTable } from 'wolfmd'

await sendTable(sock, jid, {
  title: 'WOLF TECH Table Test',
  caption: 'Native table rendering is active.',
  headers: ['Feature', 'Status', 'Details'],
  rows: [
    ['Markdown parser', 'Working', ''],
    ['Native rows', 'Working', 'Heading and data rows'],
    ['AI responses', 'Working', 'Ready for integration'],
  ],
  after: 'This sentence should render below the table.'
})
```

`sendTable` takes either `headers` + `rows`, or a prebuilt markdown string
in `table`. Column alignment is per column with `align`, an array of
`'left' | 'center' | 'right'`:

```js
await sendTable(sock, jid, {
  title: 'Leaderboard',
  headers: ['Rank', 'User', 'Score'],
  align: ['center', 'left', 'right'],
  rows: [
    ['1', 'mw-akidenis', '303'],
    ['2', 'silentwolf', '287'],
  ]
})
```

`makeTable(headers, rows, align)` returns the markdown string if you want to
build it yourself. Cells containing a literal `|` or a newline are escaped
and flattened so they cannot break the table, and every row must have the
same number of columns as the header (Baileys throws otherwise).

The title shows above the first table only. Prose in `caption` (before) and
`after` (after) renders as plain text around the table.

## Plain-text table

```js
import { sendTextTable } from 'wolfmd'

// Same table, but sent as regular `| a | b |` text -- no native rendering.
await sendTextTable(sock, jid, 'Caption here', ['A', 'B'], [['1', '2']])
```

Use this when the recipient's client does not render native tables, or when
you want the table inline in a longer text message.

## How the native table works

`sendTable` sends `{ markdownTable, tableTitle }` through the socket.
Baileys (`Utils/messages.ts`) turns that into an AI rich-response message:
the markdown is parsed into text submessages and native table submessages
(`parseMarkdownTables` in `Utils/rich-response.ts`), so prose around the
table survives and multiple tables in one message are supported. A table
needs a header row, a separator row (`---`, `:---:`, `---:`), and data rows
with matching column counts.

## License

MIT — see LICENSE.
