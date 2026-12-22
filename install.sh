#!/usr/bin/env bash
# design-taste installer: detects installed agent harnesses and installs the skill where each one reads it.
# Works from a clone (./skills/design-taste) or from the extracted release zip.
#
# Usage: ./install.sh [--user|--project [DIR]] [--copy] [--only LIST] [--agents-md] [--dry-run] [--uninstall] [--yes]
#   --user         install for your user account (default)
#   --project DIR  install into DIR (default: current directory) instead of your home
#   --copy         copy files instead of symlinking (use on Windows/WSL mounts or if a harness ignores symlinks)
#   --only LIST    comma list of: claude,codex,gemini,opencode,hermes,kiro,windsurf  (default: all detected)
#   --agents-md    also add the short always-on core block: to each detected harness's global instruction file, or with --project
#                  to AGENTS.md (read by Cursor, Copilot, Windsurf, Cline, Zed, Amp...), plus CONVENTIONS.md (Aider) and .rules (Zed) if present
#   --dry-run      print what would happen, change nothing
#   --uninstall    remove what this script installed
#   --yes          accepted for older scripts; the installer never prompts
set -euo pipefail

NAME="design-taste"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$HERE/skills/$NAME"; [ -f "$SRC/SKILL.md" ] || SRC="$HERE/$NAME"; [ -f "$SRC/SKILL.md" ] || SRC="$HERE"
[ -f "$SRC/SKILL.md" ] || { echo "Cannot find $NAME/SKILL.md next to this script." >&2; exit 1; }
SNIPPET="$HERE/adapters/agents-md-snippet.md"

MODE=user; PROJECT_DIR=""; COPY=0; ONLY=""; AGENTS_MD=0; DRY=0; UNINSTALL=0
while [ $# -gt 0 ]; do
  case "$1" in
    --user) MODE=user;;
    --project) MODE=project; if [ "${2:-}" ] && [ "${2#--}" = "$2" ]; then PROJECT_DIR="$2"; shift; fi;;
    --copy) COPY=1;; --only) [ -n "${2:-}" ] || { echo "--only needs a list, e.g. --only claude,codex" >&2; exit 2; }; ONLY="$2"; shift;; --agents-md) AGENTS_MD=1;;
    --dry-run) DRY=1;; --uninstall) UNINSTALL=1;; --yes|-y) ;;
    -h|--help) sed -n '2,15p' "$0"; exit 0;;
    *) echo "Unknown option: $1" >&2; exit 2;;
  esac; shift
done
[ "$MODE" = project ] && PROJECT_DIR="$(cd "${PROJECT_DIR:-.}" && pwd)"

if [ "$MODE" = project ]; then
  CANON="$PROJECT_DIR/.agents/skills/$NAME"; CLAUDE_T="$PROJECT_DIR/.claude/skills/$NAME"
  HERMES_T="$PROJECT_DIR/.hermes/skills/$NAME"; OPENCODE_T="$PROJECT_DIR/.opencode/skills/$NAME"
  KIRO_T="$PROJECT_DIR/.kiro/skills/$NAME"; WINDSURF_T="$PROJECT_DIR/.windsurf/skills/$NAME"
else
  CANON="${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}/$NAME"; CLAUDE_T="$HOME/.claude/skills/$NAME"
  HERMES_T="$HOME/.hermes/skills/$NAME"; OPENCODE_T="$HOME/.config/opencode/skills/$NAME"
  KIRO_T="$HOME/.kiro/skills/$NAME"; WINDSURF_T="$HOME/.codeium/windsurf/skills/$NAME"
fi

declare -a REPORT=()
say(){ printf '%s\n' "$*"; }
run(){ if [ "$DRY" = 1 ]; then printf "  [dry-run] %s\n" "$*" >&2; else "$@"; fi; }
want(){ [ -z "$ONLY" ] && return 0; case ",$ONLY," in *",$1,"*) return 0;; esac; return 1; }
have(){ command -v "$1" >/dev/null 2>&1 || [ -d "$2" ]; }
add(){ REPORT+=("$(printf '%-10s %-9s %s' "$1" "$2" "$3")"); }

same(){ [ -d "$1" ] && diff -rq "$SRC" "$1" >/dev/null 2>&1; }

# Backups live beside the skills folder, never inside it: a harness would load a backup in there as a second design-taste.
backup(){ # $1 = path to move aside; prints where it went
  local root b n=1; root="$(dirname "$(dirname "$1")")/$NAME-backups"; b="$root/$(date +%Y%m%d%H%M%S)"
  while [ -e "$b" ] || [ -L "$b" ]; do b="${b%%_*}_$n"; n=$((n+1)); done
  run mkdir -p "$root"; run mv "$1" "$b"; echo "$b"
}
# Versions up to 2.17.2 left backups inside the skills folder. Move them out.
rescue_old_backups(){ local o; for o in "$1".bak-*; do { [ -e "$o" ] || [ -L "$o" ]; } && say "  moved old backup out of the skills folder: $(backup "$o")"; done; return 0; }

place_copy(){ # $1 = target dir
  local t="$1"
  if same "$t"; then echo "up-to-date"; return; fi
  if [ -e "$t" ] || [ -L "$t" ]; then
    local b; b="$(backup "$t")"; run mkdir -p "$(dirname "$t")"; run cp -R "$SRC" "$t"; echo "updated (old kept at $b)"; return
  fi
  run mkdir -p "$(dirname "$t")"; run cp -R "$SRC" "$t"; echo "installed"
}
place_link(){ # $1 = target, points at canonical copy
  local t="$1"
  if [ "$COPY" = 1 ]; then place_copy "$t"; return; fi
  if [ -L "$t" ] && [ "$(readlink "$t")" = "$CANON" ]; then echo "up-to-date"; return; fi
  if [ -e "$t" ] || [ -L "$t" ]; then
    if same "$t"; then echo "up-to-date (copy)"; return; fi
    backup "$t" >/dev/null
  fi
  run mkdir -p "$(dirname "$t")"; run ln -s "$CANON" "$t"; echo "linked -> $CANON"
}
remove(){ local t="$1"; if [ -e "$t" ] || [ -L "$t" ]; then run rm -rf "$t"; echo "removed"; else echo "not present"; fi; }

START="<!-- design-taste:start -->"; END="<!-- design-taste:end -->"
# True when the markers in $1 are missing or come in clean start/end pairs. Otherwise stripping would eat the user's own text.
markers_ok(){ awk -v s="$START" -v e="$END" 'index($0,s){if(o)bad=1;o=1} index($0,e){if(!o)bad=1;o=0} END{exit((bad||o)?1:0)}' "$1"; }
# Print $1 without the block and without trailing blank lines, so repeat installs do not grow the file.
without_block(){ awk -v s="$START" -v e="$END" 'index($0,s){skip=1} !skip{ if($0 ~ /^[ \t]*$/){blank=blank $0 "\n"} else {printf "%s%s\n",blank,$0; blank=""} } index($0,e){skip=0}' "$1"; }
agents_block(){ # $1 = instruction file
  local f="$1" body kept; [ -f "$SNIPPET" ] || { echo "snippet missing"; return; }
  body="$(sed "s#<SKILL_DIR>#$CANON#g" "$SNIPPET")"
  if [ -f "$f" ] && ! markers_ok "$f"; then echo "SKIPPED $f: its design-taste start/end markers do not pair up; fix or delete them, then re-run"; return; fi
  if [ "$DRY" = 1 ]; then echo "[dry-run] would write block to $f"; return; fi
  mkdir -p "$(dirname "$f")"; touch "$f"; kept="$(without_block "$f")"
  # Write through the file rather than replacing it, so a symlinked dotfile stays a symlink.
  { [ -z "$kept" ] || printf '%s\n\n' "$kept"; printf '%s\n%s\n%s\n' "$START" "$body" "$END"; } > "$f"; echo "always-on block written to $f"
}
agents_unblock(){ local f="$1" kept; [ -f "$f" ] && grep -qF -e "$START" -e "$END" "$f" || return 0
  if ! markers_ok "$f"; then echo "SKIPPED $f: its design-taste start/end markers do not pair up; remove the block by hand"; return; fi
  [ "$DRY" = 1 ] && { echo "[dry-run] would strip block from $f"; return; }
  kept="$(without_block "$f")"; { [ -z "$kept" ] || printf '%s\n' "$kept"; } > "$f"; echo "block removed from $f"; }

if [ "$UNINSTALL" = 1 ]; then
  say "Uninstalling $NAME ($MODE)…"
  for t in "$CANON" "$CLAUDE_T" "$HERMES_T" "$OPENCODE_T" "$KIRO_T" "$WINDSURF_T"; do say "  $t: $(remove "$t")"; done
  if [ "$MODE" = project ]; then files=("$PROJECT_DIR/AGENTS.md" "$PROJECT_DIR/CONVENTIONS.md" "$PROJECT_DIR/.rules")
  else files=("$HOME/.codex/AGENTS.md" "$HOME/.config/opencode/AGENTS.md" "$HOME/.gemini/GEMINI.md"); fi
  for f in "${files[@]}"; do agents_unblock "$f"; done
  exit 0
fi

say "Installing $NAME ($MODE) from $SRC"
[ "$DRY" = 1 ] && say "Dry run: nothing is changed; the table shows what would happen."
for t in "$CANON" "$CLAUDE_T" "$HERMES_T" "$OPENCODE_T" "$KIRO_T" "$WINDSURF_T"; do rescue_old_backups "$t"; done
# Canonical copy: Codex, Gemini CLI and OpenCode read .agents/skills natively; Hermes can via skills.external_dirs.
r="$(place_copy "$CANON")"; add "canonical" "yes" "$CANON ($r)"

if want claude && { [ "$MODE" = project ] || have claude "$HOME/.claude"; }; then
  add "claude" "yes" "$CLAUDE_T ($(place_link "$CLAUDE_T"))"
else add "claude" "no" "not detected (re-run with --only claude to force)"; fi

for h in codex gemini; do
  d="$HOME/.$h"; if want "$h" && { [ "$MODE" = project ] || have "$h" "$d"; }; then
    add "$h" "yes" "reads $(dirname "$CANON") natively; restart the CLI"
  else add "$h" "no" "not detected"; fi
done

if want opencode && { [ "$MODE" = project ] || have opencode "$HOME/.config/opencode"; }; then
  add "opencode" "yes" "reads $(dirname "$CANON") natively (no extra copy, avoids duplicate same-name skills)"
else add "opencode" "no" "not detected"; fi

if want hermes && { [ "$MODE" = project ] || have hermes "$HOME/.hermes"; }; then
  add "hermes" "yes" "$HERMES_T ($(place_copy "$HERMES_T"))"
else add "hermes" "no" "not detected"; fi

# Kiro and Windsurf keep skills in their own folders; the rest below read .agents/skills (verified against their docs 2026-10-07).
if want kiro && { { [ "$MODE" = project ] && [ -d "$PROJECT_DIR/.kiro" ]; } || { [ "$MODE" = user ] && have kiro "$HOME/.kiro"; }; }; then
  add "kiro" "yes" "$KIRO_T ($(place_link "$KIRO_T"))"
else add "kiro" "no" "not detected"; fi
if want windsurf && { { [ "$MODE" = project ] && [ -d "$PROJECT_DIR/.windsurf" ]; } || { [ "$MODE" = user ] && have windsurf "$HOME/.codeium"; }; }; then
  add "windsurf" "yes" "$WINDSURF_T ($(place_link "$WINDSURF_T"))"
else add "windsurf" "no" "not detected"; fi
for pair in "cursor:$HOME/.cursor" "copilot:$HOME/.copilot" "junie:$HOME/.junie" "roo:$HOME/.roo"; do
  h="${pair%%:*}"; d="${pair#*:}"
  if [ -d "$d" ]; then add "$h" "yes" "reads $(dirname "$CANON") natively; restart it"; fi
done

if [ "$AGENTS_MD" = 1 ] && [ "$MODE" = user ]; then
  have codex "$HOME/.codex" && want codex && add "codex" "always-on" "$(agents_block "$HOME/.codex/AGENTS.md")"
  have opencode "$HOME/.config/opencode" && want opencode && add "opencode" "always-on" "$(agents_block "$HOME/.config/opencode/AGENTS.md")"
  have gemini "$HOME/.gemini" && want gemini && add "gemini" "always-on" "$(agents_block "$HOME/.gemini/GEMINI.md")"
elif [ "$AGENTS_MD" = 1 ]; then
  add "agents-md" "project" "$(agents_block "$PROJECT_DIR/AGENTS.md")"
  if [ -e "$PROJECT_DIR/.aider.conf.yml" ] || [ -e "$PROJECT_DIR/CONVENTIONS.md" ]; then
    add "aider" "always-on" "$(agents_block "$PROJECT_DIR/CONVENTIONS.md"); add 'read: CONVENTIONS.md' to .aider.conf.yml"
  fi
  [ -e "$PROJECT_DIR/.rules" ] && add "zed" "always-on" "$(agents_block "$PROJECT_DIR/.rules") (.rules outranks AGENTS.md in Zed)"
fi

say ""; printf '%-10s %-9s %s\n' HARNESS INSTALLED DETAIL; for l in "${REPORT[@]}"; do say "$l"; done
f="$CANON/SKILL.md"
if [ "$DRY" != 1 ]; then n="$(awk '/^name:/{gsub(/^name:[ ]*"?|"?[ ]*$/,"");print;exit}' "$f")"; [ "$n" = "$NAME" ] && say "
Verified: $f has name=$n" || say "WARNING: name in $f is '$n' (expected $NAME)"; fi
say "
Paperclip: not a file install. In your company's Skills page import the GitHub repo that hosts this package, then add '$NAME' to the agents that do design work (see INSTALL.md)."
say "Claude apps (claude.ai / desktop): upload design-taste-skill.zip under Settings → Capabilities → Skills."
