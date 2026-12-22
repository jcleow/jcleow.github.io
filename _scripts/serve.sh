#!/bin/bash
# Preview the site locally: ./_scripts/serve.sh
# Extra options go to Jekyll, for example: ./_scripts/serve.sh --port 4001
set -euo pipefail

cd "$(dirname "$0")/.."

# The Ruby that comes with macOS (2.6) is too old, so prefer Homebrew's.
for dir in /opt/homebrew/opt/ruby/bin /usr/local/opt/ruby/bin; do
  if [ -x "$dir/ruby" ]; then
    export PATH="$dir:$PATH"
    break
  fi
done

if ! ruby -e 'exit((RUBY_VERSION.split(".").map(&:to_i) <=> [3, 2]) >= 0)' 2>/dev/null; then
  echo "This site needs Ruby 3.2 or newer. Found: $(ruby -v 2>/dev/null || echo none)"
  echo "Install it with:  brew install ruby"
  echo "Then run this script again."
  exit 1
fi

echo "Using $(ruby -v)"

# Install gems only when something is missing.
bundle check >/dev/null 2>&1 || bundle install

echo "Notes: http://localhost:4000/notes/  (the port differs if you pass --port)"
echo "Press Ctrl+C to stop."
exec bundle exec jekyll serve --livereload "$@"
