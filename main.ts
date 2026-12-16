// Fastest Log Secret Redactor — make.fun entry.
// Reads the single /input/<id>.in log, writes /output/<id>.out with, in order:
//   (1) /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g          -> [KEY]
//   (2) /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g -> [EMAIL]
//   (3) /\b(?:\d{4}[- ]?){3}\d{4}\b/g              -> [CARD]
// Every other byte is left exactly as it was.
//
// Speed notes:
// - The file is read and written as latin1, so each byte is one char code.
//   Every character the patterns name is ASCII, and every byte of a
//   multi-byte UTF-8 sequence is >= 0x80, hence never a pattern character
//   and never a JS word character — so matches and \b boundaries are the
//   same as on the decoded text, while UTF-8 decode/encode is skipped and
//   non-ASCII bytes round-trip unchanged.
// - Passes 1 and 3 are plain global replaces (the regex engine anchors on
//   the key prefixes / digit groups and skips the rest quickly).
// - Pass 2 is the expensive one as a regex: its local-part class matches
//   almost every word, so the engine backtracks at nearly every position.
//   Instead this scans only the '@' positions (indexOf), expands the
//   maximal local-part run to the left and the maximal domain run to the
//   right, and picks the rightmost dot in the domain run that is preceded
//   by at least one domain character and followed by at least two letters
//   — exactly the match the greedy regex with backtracking would take,
//   resuming the search right after each match. Verified against the
//   regex by fuzzing (random and structured cases, incl. second '@',
//   digit after the TLD, keys inside emails, glued cards).

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Character classes for the email pass, indexed by latin1 char code.
const LOCAL = new Uint8Array(256); // [A-Za-z0-9._%+-]
const DOMAIN = new Uint8Array(256); // [A-Za-z0-9.-]
const LETTER = new Uint8Array(256); // [A-Za-z]
for (let c = 48; c <= 57; c++) LOCAL[c] = DOMAIN[c] = 1; // 0-9
for (let c = 65; c <= 90; c++) LOCAL[c] = DOMAIN[c] = LETTER[c] = 1; // A-Z
for (let c = 97; c <= 122; c++) LOCAL[c] = DOMAIN[c] = LETTER[c] = 1; // a-z
for (const c of [46, 95, 37, 43, 45]) LOCAL[c] = 1; // . _ % + -
DOMAIN[46] = DOMAIN[45] = 1; // . -

function redactEmails(s: string): string {
  let at = s.indexOf('@');
  if (at < 0) return s;
  const n = s.length;
  let out: string[] | null = null;
  let last = 0; // output is copied verbatim up to here
  let resume = 0; // regex search resumes here (end of the previous match)
  while (at >= 0) {
    // Local part: maximal run of LOCAL chars ending at '@', not starting
    // before the resume point.
    let start = at;
    while (start > resume && LOCAL[s.charCodeAt(start - 1)]) start--;
    let end = -1;
    if (start < at) {
      // Domain: maximal run of DOMAIN chars after '@'.
      let dEnd = at + 1;
      while (dEnd < n && DOMAIN[s.charCodeAt(dEnd)]) dEnd++;
      // Rightmost dot with >= 1 domain char before it and >= 2 letters
      // after it; the match ends after those letters.
      for (let d = dEnd - 1; d > at + 1; d--) {
        if (s.charCodeAt(d) === 46) {
          let t = d + 1;
          while (t < dEnd && LETTER[s.charCodeAt(t)]) t++;
          if (t - d >= 3) {
            end = t;
            break;
          }
        }
      }
    }
    if (end > 0) {
      if (out === null) out = [];
      out.push(s.slice(last, start), '[EMAIL]');
      last = resume = end;
      at = s.indexOf('@', end);
    } else {
      at = s.indexOf('@', at + 1);
    }
  }
  if (out === null) return s;
  out.push(s.slice(last));
  return out.join('');
}

const id = readdirSync('/input')[0];
let s = readFileSync('/input/' + id, 'latin1');
if (s.includes('k_')) {
  s = s.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
}
s = redactEmails(s);
s = s.replace(/\b\d{4}(?:[- ]?\d{4}){3}\b/g, '[CARD]');
// The input name always ends in ".in"; swap the suffix for ".out".
writeFileSync('/output/' + id.slice(0, -3) + '.out', s, 'latin1');
