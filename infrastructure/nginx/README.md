# infrastructure/nginx/

Nginx reverse-proxy template for VPS deployments.

## Files

- `cocpit.conf` — HTTP→HTTPS redirect, TLS termination, proxy pass to the
  Cocpit backend on `127.0.0.1:3000` with WebSocket upgrade headers

Replace `cockpit.example.com` and certificate paths before use.
See `MANIFEST.md` for the file listing.
