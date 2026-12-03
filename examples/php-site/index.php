<?php
declare(strict_types=1);
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Cocpit PHP SDK Demo</title>
  </head>
  <body>
    <h1>Cocpit PHP Example</h1>
    <p>Open DevTools Network tab and click the button below to send an event to <code>/collect.php</code>.</p>
    <button type="button" onclick="Cocpit.track('php_demo_click', { source: 'button' })">
      Track event
    </button>

    <script>
      window.__COCPIT__ = {
        endpoint: "/collect.php",
        tool: "php-demo",
        autoTrack: { pageview: true, click: true, error: true }
      };
    </script>
    <!-- Replace with local ./cocpit-sdk.iife.js or your CDN URL -->
    <script src="https://cdn.vib.tools/cocpit-sdk.iife.js" defer></script>
    <!-- Alternative attribute mode:
    <script data-cocpit-tool="php-demo" src="https://cdn.vib.tools/cocpit-sdk.iife.js" defer></script>
    -->
  </body>
</html>
