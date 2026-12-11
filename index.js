// wolfmd -- WhatsApp native markdown tables for wolfsocket
// (WOLF TECH). Transparent, unobfuscated -- read it, audit it, fork it.
//
// One thing, done well: native tables (the `tabletest` way). Baileys
// renders the markdown as a real WhatsApp table (rich-response), with a
// title above it. A plain-text table helper is included for clients that
// do not render native tables.
//
// Usage:
//   import { sendTable } from 'wolfmd'
//   await sendTable(sock, jid, {
//       title: 'WOLF TECH Table Test',
//       caption: 'Native table rendering is active.',
//       headers: ['Feature', 'Status', 'Details'],
//       rows: [
//           ['Markdown parser', 'Working', ''],
//           ['Native rows', 'Working', 'Heading and data rows'],
//       ],
//       after: 'This sentence should render below the table.'
//   })

function fail(message) {
	throw new Error(`wolfmd: ${message}`)
}

/** Column alignments for the separator row: left `---`, center `:---:`, right `---:`. */
export const TABLE_ALIGN = {
	LEFT: 'left',
	CENTER: 'center',
	RIGHT: 'right'
}

const alignCell = (align) => {
	if (align === 'center' || align === ':---:') return ':---:'
	if (align === 'right' || align === '---:') return '---:'
	return '---'
}

// A literal `|` or newline inside a cell would split the row, so escape the
// pipe (the native parser understands `\|`) and flatten newlines to spaces.
const escapeCell = (value) => {
	const text = value === null || value === undefined ? '' : String(value)
	return text.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
}

/**
 * Build a markdown pipe table string from headers + rows.
 *
 * @param {string[]} headers column headings (at least 1)
 * @param {Array<Array<string|number>>} rows data rows, each the same length as headers
 * @param {string[]} [align] per-column alignment: 'left' | 'center' | 'right'
 * @returns {string} the markdown table (header + separator + rows)
 */
export function makeTable(headers, rows, align) {
	if (!Array.isArray(headers) || headers.length === 0) {
		fail('makeTable: headers must be a non-empty array')
	}
	if (!Array.isArray(rows)) {
		fail('makeTable: rows must be an array')
	}
	const width = headers.length
	for (const row of rows) {
		if (!Array.isArray(row) || row.length !== width) {
			fail(`makeTable: every row must have ${width} columns (got ${Array.isArray(row) ? row.length : 'not an array'})`)
		}
	}
	const head = `| ${headers.map(escapeCell).join(' | ')} |`
	const sep = `| ${headers.map((_, i) => alignCell(align ? align[i] : undefined)).join(' | ')} |`
	const body = rows.map((row) => `| ${row.map(escapeCell).join(' | ')} |`)
	return [head, sep, ...body].join('\n')
}

/**
 * Send a NATIVE WhatsApp table (the `tabletest` way). Baileys turns the
 * markdown into a rich-response message and WhatsApp renders it as a real
 * table. The title shows above the first table only.
 *
 * @param {object} sock a wolfsocket / Baileys socket
 * @param {string} jid destination JID
 * @param {object} options
 * @param {string} [options.title] title shown above the table
 * @param {string} [options.caption] prose shown before the table
 * @param {string} [options.after] prose shown after the table
 * @param {string} [options.table] a prebuilt markdown table string (use instead of headers/rows)
 * @param {string[]} [options.headers] column headings (with options.rows)
 * @param {Array<Array<string|number>>} [options.rows] data rows
 * @param {string[]} [options.align] per-column alignment
 * @param {object} [options.quoted] message to quote
 */
export async function sendTable(sock, jid, options = {}) {
	if (!sock || typeof sock.sendMessage !== 'function') {
		fail('sendTable: sock must be a connected socket')
	}
	if (!jid || typeof jid !== 'string') {
		fail('sendTable: jid must be a string')
	}
	const table = options.table
		? String(options.table)
		: makeTable(options.headers, options.rows, options.align)
	if (!table.trim()) {
		fail('sendTable: table must not be empty')
	}
	const parts = []
	if (options.caption) parts.push(String(options.caption).trim())
	parts.push(table.trim())
	if (options.after) parts.push(String(options.after).trim())
	const markdownTable = parts.join('\n\n')
	return sock.sendMessage(jid, {
		markdownTable,
		tableTitle: options.title,
	}, { quoted: options.quoted })
}

/**
 * Send a plain-text markdown table (the `| a | b |` text, as regular text).
 * Renders as text, not a native table -- use sendTable for the native look.
 */
export async function sendTextTable(sock, jid, caption, headers, rows, quoted) {
	if (!sock || typeof sock.sendMessage !== 'function') {
		fail('sendTextTable: sock must be a connected socket')
	}
	const table = makeTable(headers, rows)
	const text = caption ? `${caption}\n\n${table}` : table
	return sock.sendMessage(jid, { text }, { quoted })
}

export default {
	makeTable,
	sendTable,
	sendTextTable,
	TABLE_ALIGN,
}
