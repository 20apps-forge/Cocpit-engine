<?php
// Cocpit integration for a plain PHP site — no build step required.
// Drop this snippet into <head> (or before </body>) on every page.
?>
<script>
  window.__COCPIT__ = {
    enabled: true,
    endpoint: '/_cocpit/collect',
    siteKey: 'php-site',
  };
</script>
<script src="https://cdn.jsdelivr.net/npm/@cocpit/sdk@latest/dist/cocpit-sdk.iife.js" defer></script>
<?php
