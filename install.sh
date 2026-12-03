#!/usr/bin/env bash
set -euo pipefail

# Install Firefly Studio Skills into Claude Code, GitHub Copilot, OpenAI Codex,
# OpenCode, Cursor, or universal ~/.agents/skills.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_SRC="${SCRIPT_DIR}/skills"
AGENTS_SRC="${SCRIPT_DIR}/agents"

TARGET="all"
SCOPE="user"
MODE="copy"
UNINSTALL=false
DOCTOR=false

usage() {
  cat <<'EOF'
Usage: ./install.sh [options]

Options:
  --target <name>   Harness target: claude | copilot | codex | opencode | cursor | agents | all (default: all)
  --scope <scope>   Install scope: user | project (default: user)
  --symlink         Symlink skills instead of copying (keeps them updated on git pull)
  --uninstall       Remove installed Firefly Studio skills for the chosen target/scope
  --doctor          Check prerequisites (Node/npx, browser profile) and show installed harnesses
  -h, --help        Show this help message

Examples:
  ./install.sh --doctor
  ./install.sh --target claude
  ./install.sh --target copilot --scope project
  ./install.sh --target codex --symlink
  ./install.sh --target all --scope user
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target)
      TARGET="${2:-}"
      shift 2
      ;;
    --scope)
      SCOPE="${2:-}"
      shift 2
      ;;
    --symlink)
      MODE="symlink"
      shift
      ;;
    --uninstall)
      UNINSTALL=true
      shift
      ;;
    --doctor)
      DOCTOR=true
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

count_installed_skills() {
  local dir="$1"
  local count=0
  if [[ -d "$dir" ]]; then
    for skill_path in "${SKILLS_SRC}"/firefly-*; do
      local name
      name="$(basename "$skill_path")"
      if [[ -d "${dir}/${name}" || -L "${dir}/${name}" ]]; then
        count=$((count + 1))
      fi
    done
  fi
  echo "$count"
}

run_doctor() {
  local expected=0
  for _ in "${SKILLS_SRC}"/firefly-*; do
    expected=$((expected + 1))
  done

  echo "=== Firefly Studio Skills Doctor ==="
  echo ""
  echo "Prerequisites (for Playwright MCP):"
  if command -v node >/dev/null 2>&1; then
    echo "  [OK] node $(node --version)"
  else
    echo "  [MISSING] node (install Node.js 18+ to use @playwright/mcp)"
  fi
  if command -v npx >/dev/null 2>&1; then
    echo "  [OK] npx $(npx --version)"
  else
    echo "  [MISSING] npx (bundled with Node.js / npm)"
  fi
  if [[ -d "${HOME}/.firefly-browser-profile" ]]; then
    echo "  [OK] Persistent browser profile exists: ${HOME}/.firefly-browser-profile"
  else
    echo "  [INFO] No ~/.firefly-browser-profile yet (created automatically on first Playwright MCP run)"
  fi

  echo ""
  echo "Optional (local video/image + audio assembly):"
  if command -v ffmpeg >/dev/null 2>&1 && command -v ffprobe >/dev/null 2>&1; then
    echo "  [OK] $(ffmpeg -hide_banner -version 2>/dev/null | head -n 1)"
    local encoders
    encoders="$(ffmpeg -hide_banner -encoders 2>/dev/null)"
    for enc in libx264 aac; do
      if grep -qE "^ [A-Z.]{6} ${enc} " <<<"$encoders"; then
        echo "  [OK] encoder ${enc}"
      else
        echo "  [MISSING] encoder ${enc} (basic assembly will fall back to the Firefly Timeline)"
      fi
    done
  else
    echo "  [INFO] ffmpeg/ffprobe not found; assembly uses the Firefly Timeline (install: brew install ffmpeg | sudo apt install ffmpeg)"
  fi

  echo ""
  echo "Installed skills (expected ${expected} firefly-* skills):"
  local locations=(
    "Claude Code (user)|${HOME}/.claude/skills"
    "GitHub Copilot / Agents (user)|${HOME}/.agents/skills"
    "OpenAI Codex (user)|${HOME}/.codex/skills"
    "OpenCode (user)|${HOME}/.config/opencode/skills"
    "Cursor (user)|${HOME}/.cursor/skills"
    "Claude Code (project)|./.claude/skills"
    "GitHub Copilot (project)|./.github/skills"
    "Universal Agents (project)|./.agents/skills"
    "OpenCode (project)|./.opencode/skills"
    "Cursor (project)|./.cursor/skills"
  )
  for entry in "${locations[@]}"; do
    local label="${entry%%|*}"
    local path="${entry#*|}"
    local count
    count="$(count_installed_skills "$path")"
    if [[ "$count" -eq "$expected" ]]; then
      echo "  [INSTALLED] ${label}: ${count}/${expected} (${path})"
    elif [[ "$count" -gt 0 ]]; then
      echo "  [PARTIAL]   ${label}: ${count}/${expected} (${path})"
    else
      echo "  [not found] ${label}: 0/${expected} (${path})"
    fi
  done
}

if [[ "$DOCTOR" == true ]]; then
  run_doctor
  exit 0
fi

install_skills_dir() {
  local dest="$1"
  local label="$2"

  if [[ "$UNINSTALL" == true ]]; then
    for skill_path in "${SKILLS_SRC}"/firefly-*; do
      local name
      name="$(basename "$skill_path")"
      if [[ -e "${dest}/${name}" || -L "${dest}/${name}" ]]; then
        rm -rf "${dest}/${name}"
        echo "Removed ${label}: ${dest}/${name}"
      fi
    done
    return
  fi

  mkdir -p "$dest"
  for skill_path in "${SKILLS_SRC}"/firefly-*; do
    local name
    name="$(basename "$skill_path")"
    rm -rf "${dest}/${name}"
    if [[ "$MODE" == "symlink" ]]; then
      ln -s "$skill_path" "${dest}/${name}"
    else
      cp -R "$skill_path" "${dest}/${name}"
    fi
  done
  echo "Installed 9 Firefly skills (${MODE}) -> ${label}: ${dest}"
}

install_agent_file() {
  local dest="$1"
  local label="$2"
  local file="firefly-studio-operator.agent.md"

  if [[ "$UNINSTALL" == true ]]; then
    if [[ -e "${dest}/${file}" || -L "${dest}/${file}" ]]; then
      rm -f "${dest}/${file}"
      echo "Removed agent ${label}: ${dest}/${file}"
    fi
    return
  fi

  mkdir -p "$dest"
  rm -f "${dest}/${file}"
  if [[ "$MODE" == "symlink" ]]; then
    ln -s "${AGENTS_SRC}/${file}" "${dest}/${file}"
  else
    cp "${AGENTS_SRC}/${file}" "${dest}/${file}"
  fi
  echo "Installed operator agent (${MODE}) -> ${label}: ${dest}/${file}"
}

run_target() {
  local t="$1"
  case "$t" in
    claude)
      if [[ "$SCOPE" == "project" ]]; then
        install_skills_dir "./.claude/skills" "Claude Code (project)"
        install_agent_file "./.claude/agents" "Claude Code (project)"
      else
        install_skills_dir "${HOME}/.claude/skills" "Claude Code (user)"
        install_agent_file "${HOME}/.claude/agents" "Claude Code (user)"
      fi
      ;;
    copilot)
      if [[ "$SCOPE" == "project" ]]; then
        install_skills_dir "./.github/skills" "GitHub Copilot (project)"
        install_agent_file "./.github/agents" "GitHub Copilot (project)"
      else
        install_skills_dir "${HOME}/.agents/skills" "GitHub Copilot / Agents (user)"
      fi
      ;;
    codex)
      if [[ "$SCOPE" == "project" ]]; then
        install_skills_dir "./.agents/skills" "OpenAI Codex (project)"
      else
        install_skills_dir "${HOME}/.codex/skills" "OpenAI Codex (user)"
      fi
      ;;
    opencode)
      if [[ "$SCOPE" == "project" ]]; then
        install_skills_dir "./.opencode/skills" "OpenCode (project)"
      else
        install_skills_dir "${HOME}/.config/opencode/skills" "OpenCode (user)"
      fi
      ;;
    cursor)
      if [[ "$SCOPE" == "project" ]]; then
        install_skills_dir "./.cursor/skills" "Cursor (project)"
      else
        install_skills_dir "${HOME}/.cursor/skills" "Cursor (user)"
      fi
      ;;
    agents)
      if [[ "$SCOPE" == "project" ]]; then
        install_skills_dir "./.agents/skills" "Universal Agents (project)"
      else
        install_skills_dir "${HOME}/.agents/skills" "Universal Agents (user)"
      fi
      ;;
    all)
      run_target claude
      run_target copilot
      run_target codex
      run_target opencode
      run_target cursor
      ;;
    *)
      echo "Unknown target: ${t}" >&2
      usage >&2
      exit 1
      ;;
  esac
}

if [[ "$SCOPE" != "user" && "$SCOPE" != "project" ]]; then
  echo "Invalid --scope: ${SCOPE} (expected 'user' or 'project')" >&2
  exit 1
fi

run_target "$TARGET"
