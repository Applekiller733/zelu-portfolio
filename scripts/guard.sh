#!/usr/bin/env bash
# Fails the build if something that must never be published shows up in the
# source or the built site. See "Never publish" in CLAUDE.md.
set -uo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
status=0

# Words that must not appear anywhere on the site (case-insensitive).
# Aquora Spa and Lara Cons are live and their owners agreed to be shown, so
# they are no longer here. TAHARA may be named only as unreleased work.
denylist='BEGIN [A-Z ]*PRIVATE KEY'
if grep -rniE "$denylist" src public dist 2>/dev/null; then
	echo "guard: denylisted term found (see above)" >&2
	status=1
fi

# Employer wording lives in one approved place only: src/data/site.ts.
if grep -rniE "porsche" src public --exclude=site.ts 2>/dev/null; then
	echo "guard: 'Porsche' may only appear in src/data/site.ts" >&2
	status=1
fi

# TAHARA is not public yet: one line on the Now page, in site.ts, and nothing else.
if grep -rniE "tahara" src public --exclude=site.ts 2>/dev/null; then
	echo "guard: 'TAHARA' may only appear in src/data/site.ts until it launches" >&2
	status=1
fi

# No key material in the repo.
if find src public -iname "*.pem" -o -iname "*.key" 2>/dev/null | grep -q .; then
	echo "guard: key file found in src/ or public/" >&2
	status=1
fi

[ "$status" -eq 0 ] && echo "guard: clean"
exit "$status"
