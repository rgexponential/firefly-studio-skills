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

usage() {
  cat <<'EOF'
Usage: ./install.sh [options]

Options:
  --target <name>   Harness target: claude | copilot | codex | opencode | cursor | agents | all (default: all)
  --scope <scope>   Install scope: user | project (default: user)
  --symlink         Symlink skills instead of copying (keeps them updated on git pull)
  --uninstall       Remove installed Firefly Studio skills for the chosen target/scope
  -h, --help        Show this help message

Examples:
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
