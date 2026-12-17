#!/usr/bin/env bash
# Shell Party for Claude Code: one-step install for macOS and Linux.
#
#   Install or update:  curl -fsSL https://raw.githubusercontent.com/gaurangg123/claudechatmod/main/install.sh | bash
#   Uninstall:          curl -fsSL https://raw.githubusercontent.com/gaurangg123/claudechatmod/main/install.sh | bash -s -- --uninstall
#
# What it changes, and nothing else:
#   1. Installs (or updates) the shell-party plugin, and Chai the status-line cat,
#      for your Claude Code user. Set SHELL_PARTY_NO_CHAI=1 to leave Chai out.
#   2. Sets "theme" in Claude Code's settings.json, keeping every other key.
#   3. If iTerm2 is installed (macOS), adds a separate dynamic-profile file with
#      two profiles, "Shell Party" and "Shell Party Light", each with a wallpaper
#      and colors. iTerm2's own settings are not touched. Set
#      SHELL_PARTY_NO_TERMINAL=1 to skip this step.
# settings.json is backed up once, next to it, as settings.json.before-shell-party.bak.
set -euo pipefail

REPO="gaurangg123/claudechatmod"
PLUGIN="shell-party@claudechatmod"
CHAI="chai@claudechatmod"
# Where the plugins come from; a local path works too (for testing and forks).
MARKETPLACE="${SHELL_PARTY_MARKETPLACE:-$REPO}"
THEME="custom:shell-party:shell-party"
CONFIG_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
SETTINGS="$CONFIG_DIR/settings.json"
RAW="${SHELL_PARTY_RAW:-https://raw.githubusercontent.com/$REPO/main}"
# iTerm2 reads every file in DynamicProfiles; ours is one file of its own.
ITERM_DIR="${SHELL_PARTY_ITERM_DIR:-$HOME/Library/Application Support/iTerm2}"
ITERM_PROFILES="$ITERM_DIR/DynamicProfiles/shell-party.json"
DATA_DIR="${SHELL_PARTY_DATA_DIR:-$HOME/Library/Application Support/ShellParty}"

say() { printf '  %b\n' "$*"; }

# Sets "theme" in settings.json, with node or python3, whichever is there. With
# an empty value it puts back the theme the backup had (or removes Shell
# Party's). Returns 1 when neither node nor python3 is there.
set_theme() {
  local value="$1"
  if command -v node >/dev/null 2>&1; then
    node -e '
      const fs = require("fs"); const [file, theme, old] = process.argv.slice(1)
      let s = {}; try { const t = fs.readFileSync(file, "utf8"); if (t.trim()) s = JSON.parse(t) } catch (e) { if (e.code !== "ENOENT") throw e }
      let prev; try { prev = JSON.parse(fs.readFileSync(file + ".before-shell-party.bak", "utf8")).theme } catch {}
      if (theme) s.theme = theme
      else if (s.theme === old) { if (prev && prev !== old) s.theme = prev; else delete s.theme }
      fs.writeFileSync(file, JSON.stringify(s, null, 2) + "\n")' "$SETTINGS" "$value" "$THEME"
  elif command -v python3 >/dev/null 2>&1; then
    python3 - "$SETTINGS" "$value" "$THEME" <<'PY'
import json, os, sys
path, theme, old = sys.argv[1:4]
data = {}
if os.path.exists(path):
    text = open(path, encoding="utf-8").read()
    if text.strip():
        data = json.loads(text)
prev = None
try:
    prev = json.load(open(path + ".before-shell-party.bak", encoding="utf-8")).get("theme")
except Exception:
    pass
if theme:
    data["theme"] = theme
elif data.get("theme") == old:
    if prev and prev != old:
        data["theme"] = prev
    else:
        del data["theme"]
with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)
    f.write("\n")
PY
  else
    return 1
  fi
}

# One iTerm2 color entry, "#rrggbb" as sRGB components from 0 to 1.
iterm_color() {
  local h="${2#\#}"
  awk -v n="$1" -v r=$((16#${h:0:2})) -v g=$((16#${h:2:2})) -v b=$((16#${h:4:2})) \
    'BEGIN { printf "\"%s\": {\"Red Component\": %.4f, \"Green Component\": %.4f, \"Blue Component\": %.4f, \"Color Space\": \"sRGB\"}", n, r / 255, g / 255, b / 255 }'
}

# One iTerm2 profile: name, guid, wallpaper, blend, then background, foreground,
# cursor, selection and the 16 ANSI colors.
iterm_profile() {
  local name="$1" guid="$2" image="$3" blend="$4"; shift 4
  local keys=("Background Color" "Foreground Color" "Cursor Color" "Selection Color")
  local i
  printf '{"Name": "%s", "Guid": "%s", "Background Image Location": "%s", "Blend": %s, "Background Image Mode": 2' "$name" "$guid" "$image" "$blend"
  for i in 0 1 2 3; do printf ', '; iterm_color "${keys[$i]}" "$1"; shift; done
  for i in $(seq 0 15); do printf ', '; iterm_color "Ansi $i Color" "$1"; shift; done
  printf '}'
}

setup_iterm() {
  [ -n "${SHELL_PARTY_NO_TERMINAL:-}" ] && { say "Skipped: SHELL_PARTY_NO_TERMINAL is set."; return 0; }
  [ -d "$ITERM_DIR" ] || { say "iTerm2 is not installed; skipped. (Terminal.app gets the colors and the skyline.)"; return 0; }
  mkdir -p "$DATA_DIR" "$ITERM_DIR/DynamicProfiles"
  # each download is checked: this runs under "||", where set -e does not stop on a failure
  local name
  for name in wallpaper.png wallpaper-light.png; do
    if ! curl -fsSL "$RAW/terminal/$name" -o "$DATA_DIR/$name" || [ ! -s "$DATA_DIR/$name" ]; then
      say "Could not download $name; iTerm2 profiles not added."
      return 1
    fi
  done
  {
    printf '{"Profiles": ['
    iterm_profile "Shell Party" "shell-party-dark" "$DATA_DIR/wallpaper.png" 0.3 \
      "#050505" "#ECE8F5" "#FF2D95" "#5C1E70" \
      "#0B0714" "#FF3D6E" "#19F0AA" "#FFD23F" "#2D7BFF" "#B14DFF" "#00E5FF" "#CFC8E0" \
      "#5B4A7A" "#FF6B9A" "#7CFFD2" "#FFE27A" "#6FA3FF" "#E100FF" "#7DF3FF" "#FFFFFF"
    printf ', '
    iterm_profile "Shell Party Light" "shell-party-light" "$DATA_DIR/wallpaper-light.png" 0.22 \
      "#FBF9FF" "#1B1530" "#C0187A" "#E6D8F8" \
      "#1B1530" "#C4214A" "#0F8A52" "#A86A00" "#2A5AD8" "#8A2AC8" "#0A7A9A" "#D6CFE8" \
      "#655D80" "#E0446A" "#1AA86A" "#C8860A" "#4A7AF0" "#C0187A" "#1A9AB8" "#FFFFFF"
    printf ']}\n'
  } > "$ITERM_PROFILES"
  say "Added the Shell Party and Shell Party Light profiles to iTerm2 (Profiles menu)."
}

backup_once() {
  if [ -f "$SETTINGS" ] && [ ! -f "$SETTINGS.before-shell-party.bak" ]; then
    cp "$SETTINGS" "$SETTINGS.before-shell-party.bak"
  fi
}

printf '\n  \033[35mShell Party for Claude Code\033[0m\n\n'

if ! command -v claude >/dev/null 2>&1; then
  say "Claude Code is not installed (no \"claude\" command found)."
  say "Install it from https://claude.com/claude-code, then run this again."
  exit 1
fi

if [ "${1:-}" = "--uninstall" ]; then
  say '\033[36mRemoving the plugin...\033[0m'
  claude plugin uninstall "$PLUGIN" >/dev/null 2>&1 || true
  claude plugin uninstall "$CHAI" >/dev/null 2>&1 || true
  set_theme "" || say "Could not update $SETTINGS; pick another theme with /theme."
  rm -f "$ITERM_PROFILES"
  rm -rf "$DATA_DIR"
  say '\033[32mDone. Shell Party is uninstalled.\033[0m'
  echo
  exit 0
fi

if ! command -v git >/dev/null 2>&1; then
  say "git is needed to download the theme. Install git, then run this again."
  exit 1
fi

# The backup comes first: the plugin install below writes settings.json too.
mkdir -p "$CONFIG_DIR"
backup_once

# 1. The plugin: update it when it's there, install it when it isn't, and take
#    out the old Neon Miami plugin it replaces.
say '\033[36m[1/3] Installing the plugin...\033[0m'
listed="$(claude plugin list 2>/dev/null || true)"
case "$listed" in *neon-miami@claudechatmod*) claude plugin uninstall neon-miami@claudechatmod >/dev/null 2>&1 || true ;; esac
case "$listed" in
  *"$PLUGIN"*)
    claude plugin marketplace update claudechatmod >/dev/null 2>&1 || true
    claude plugin update "$PLUGIN" ;;
  *)
    claude plugin install shell-party --marketplace "$MARKETPLACE" -y ;;
esac
# Chai, the status-line cat: on by default, and never a reason to stop the install.
if [ -n "${SHELL_PARTY_NO_CHAI:-}" ]; then
  say "Chai skipped: SHELL_PARTY_NO_CHAI is set."
else
  case "$listed" in
    *"$CHAI"*) claude plugin update "$CHAI" || say "Chai did not update; Shell Party is fine." ;;
    *) claude plugin install chai --marketplace "$MARKETPLACE" -y || say "Chai did not install; Shell Party is fine. Run this again later to add Chai." ;;
  esac
fi

# 2. Claude Code's terminal colors.
say '\033[36m[2/3] Turning on the Shell Party colors...\033[0m'
if ! set_theme "$THEME"; then
  say "Could not update $SETTINGS (needs node or python3). Pick \"Shell Party\" in /theme instead."
fi

# 3. iTerm2: profiles with a wallpaper (iTerm2 can't animate a background).
say '\033[36m[3/3] Setting up iTerm2...\033[0m'
setup_iterm || say "Could not set up iTerm2; the plugin and colors are installed."

echo
say '\033[32mDone. Start a new Claude Code session to see it:\033[0m'
say '  - Desktop app: animated scenes behind the chat. /party-shell mode light for bright scenes.'
say '  - iTerm2: pick "Shell Party" or "Shell Party Light" from the Profiles menu, then run claude.'
say '  - Any terminal (Terminal.app, Linux): neon colors and a skyline above the prompt.'
say '  - Type /party-shell in a session for scenes and settings.'
[ -z "${SHELL_PARTY_NO_CHAI:-}" ] && say '  - Chai, your neon cat, sits in the status line. Type /chai to pet it or change its color.'
echo
