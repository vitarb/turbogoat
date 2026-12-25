# Default: launch TurboGoat in the browser
default: play

# Serve TurboGoat locally and open it in the default browser
play port="8000":
    #!/usr/bin/env bash
    set -euo pipefail
    url="http://127.0.0.1:{{port}}"
    python3 -m http.server {{port}} --bind 127.0.0.1 &
    server_pid=$!
    trap 'kill "$server_pid" 2>/dev/null || true' EXIT
    trap 'kill "$server_pid" 2>/dev/null || true; exit 0' INT TERM
    for _ in 1 2 3 4 5 6 7 8 9 10; do
        if ! kill -0 "$server_pid" 2>/dev/null; then
            wait "$server_pid"
        fi
        if python3 -c "import socket, sys; s = socket.create_connection(('127.0.0.1', int(sys.argv[1])), 0.1); s.close()" {{port}} 2>/dev/null; then
            break
        fi
        sleep 0.1
    done
    echo "TurboGoat running at $url (Ctrl-C to stop)"
    if command -v xdg-open >/dev/null 2>&1; then
        xdg-open "$url" </dev/null >/dev/null 2>&1 &
    elif command -v open >/dev/null 2>&1; then
        open "$url" </dev/null >/dev/null 2>&1 &
    fi
    wait "$server_pid"

# Run unit tests
test:
    node --test game.test.js
