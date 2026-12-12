// Pure parsing/CSV helpers for the live data-log view (no DOM access, testable in node).

// Split a serial text stream into complete lines, keeping the unfinished tail.
function splitLines(buffer, chunk) {
    const text = buffer + chunk;
    const parts = text.split(/\r\n|\n|\r/);
    const rest = parts.pop();
    return { lines: parts, rest };
}

// opts: { delimiter, nodeMode: 'last'|'first'|'index', nodeIndex (1-based), filter (regex string), ignoreCmd }
// Returns null if the line is not a data-log row, else { node, fields }.
function parseLogLine(line, opts) {
    const delim = opts.delimiter || ",";   // "," ";" "\t" or "ws" (any whitespace)
    const trimmed = line.trim();
    if (!trimmed) return null;
    if (opts.ignoreCmd && /^(>|CMD-)/i.test(trimmed)) return null;
    if (opts.filter) {
        let re;
        try { re = new RegExp(opts.filter); } catch (e) { re = null; }
        if (re && !re.test(trimmed)) return null;
    }
    const split = (t) => delim === "ws" ? t.split(/\s+/) : t.split(delim);
    if (opts.nodeMode === "prefix") {
        // e.g. "node4> LOG 1 sonar 00:01:47 92"  ->  node "node4", fields [node4, LOG, 1, sonar, 00:01:47, 92]
        const m = /^([^\s>]+)>\s*(.*)$/.exec(trimmed);
        if (!m) return null;
        const body = m[2].trim();
        if (!body) return null;
        return { node: m[1], fields: [m[1], ...split(body).map(f => f.trim())] };
    }
    if (delim !== "ws" && !trimmed.includes(delim)) return null;
    if (delim === "ws" && !/\s/.test(trimmed)) return null;
    const fields = split(trimmed).map(f => f.trim());
    let idx;
    if (opts.nodeMode === "first") idx = 0;
    else if (opts.nodeMode === "index") idx = Math.max(0, (parseInt(opts.nodeIndex, 10) || 1) - 1);
    else idx = fields.length - 1;
    const node = (fields[idx] !== undefined && fields[idx] !== "") ? fields[idx] : "?";
    return { node, fields };
}

// Mesh route tags such as "[sonarNorth -> me: 1 hop via sonarNorth]": remove them from a line.
// A line that contained only a tag becomes "" (callers drop empty results).
function stripHops(line) {
    return line.replace(/\s*\[[^\[\]]*->[^\[\]]*\]\s*/g, " ").trim();
}

function csvEscape(v) {
    v = String(v);
    return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}

function rowsToCsv(header, rows) {
    const out = [];
    if (header && header.length) out.push(header.map(csvEscape).join(","));
    for (const r of rows) out.push(r.map(csvEscape).join(","));
    return out.join("\n") + "\n";
}

if (typeof module !== "undefined") module.exports = { stripHops, splitLines, parseLogLine, csvEscape, rowsToCsv };
