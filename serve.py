#!/usr/bin/env python3
"""Optional: serve this folder on http://localhost:8000 (a secure context for Web Serial).
Usually you can just double-click index.html in Chrome/Edge/Brave instead."""
import http.server, socketserver, webbrowser, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PORT = 8000
with socketserver.TCPServer(("127.0.0.1", PORT), http.server.SimpleHTTPRequestHandler) as s:
    print(f"Serving on http://localhost:{PORT}  (Ctrl+C to stop)")
    webbrowser.open(f"http://localhost:{PORT}/")
    s.serve_forever()
