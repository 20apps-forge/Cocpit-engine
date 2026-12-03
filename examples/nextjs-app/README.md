# Next.js example

Integrate Cocpit tracking into a Next.js app.

```tsx
import { CocpitProvider, useTrack } from '@cocpit/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <CocpitProvider config={{ endpoint: '/_cocpit/collect', siteKey: 'my-app' }}>
          {children}
        </CocpitProvider>
      </body>
    </html>
  );
}
```
