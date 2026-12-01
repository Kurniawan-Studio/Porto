#!/usr/bin/env sh
# One-shot GitHub push using a token kept in the environment, never in .git/config.
# Usage: GITHUB_USER=username GITHUB_TOKEN=ghp_xxx sh deploy.sh
set -eu

: "${GITHUB_USER:?Set GITHUB_USER to your GitHub username}"
: "${GITHUB_TOKEN:?Set GITHUB_TOKEN (Personal Access Token, scope: repo)}"

REPO="${REPO_NAME:-portfolio}"

curl -sS -f -X POST https://api.github.com/user/repos \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  -d "{\"name\":\"$REPO\",\"private\":false}" >/dev/null 2>&1 || true

git push "https://x-access-token:$GITHUB_TOKEN@github.com/$GITHUB_USER/$REPO.git" HEAD:main

echo "Pushed to https://github.com/$GITHUB_USER/$REPO"
echo "Next: import that repo at https://vercel.com/new"
