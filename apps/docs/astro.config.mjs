import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [
    starlight({
      title: "Cocpit",
      description: "Multi-domain tool orchestration engine — one engine, many tools, zero iframes.",
      sidebar: [
        {
          label: "Overview",
          items: [
            { label: "What is Cocpit?", link: "/" },
            { label: "Why Cocpit?", link: "/why-cocpit/" },
          ],
        },
        {
          label: "Getting Started",
          items: [
            { label: "Installation", link: "/getting-started/installation/" },
            { label: "First Route", link: "/getting-started/first-route/" },
            { label: "Cloudflare Quickstart", link: "/getting-started/quickstart-cloudflare/" },
          ],
        },
        {
          label: "Concepts",
          items: [
            { label: "How It Works", link: "/concepts/how-it-works/" },
            { label: "Routing", link: "/concepts/routing/" },
            { label: "Rewriting", link: "/concepts/rewriting/" },
            { label: "SDK & Collector", link: "/concepts/sdk-collector/" },
          ],
        },
        {
          label: "Packages",
          items: [
            { label: "@cocpit/core", link: "/packages/core/" },
            { label: "@cocpit/config", link: "/packages/config/" },
            { label: "@cocpit/sdk", link: "/packages/sdk/" },
            { label: "@cocpit/react", link: "/packages/react/" },
            { label: "@cocpit/cli", link: "/packages/cli/" },
            { label: "@cocpit/types", link: "/packages/types/" },
          ],
        },
        {
          label: "Reference",
          items: [
            { label: "Config Reference", link: "/reference/config-reference/" },
            { label: "Core API", link: "/reference/core-api/" },
            { label: "SDK API", link: "/reference/sdk-api/" },
            { label: "React API", link: "/reference/react-api/" },
            { label: "CLI Reference", link: "/reference/cli-reference/" },
          ],
        },
        {
          label: "Deployment",
          items: [
            { label: "Cloudflare Workers", link: "/deployment/cloudflare-workers/" },
            { label: "Docker & VPS", link: "/deployment/docker-vps/" },
            { label: "Coolify", link: "/deployment/coolify/" },
            { label: "Nginx", link: "/deployment/nginx/" },
          ],
        },
        {
          label: "Guides",
          items: [
            { label: "Migrating a Tool", link: "/guides/migrating-a-tool/" },
            { label: "Multiple Tools", link: "/guides/multiple-tools/" },
            { label: "Troubleshooting", link: "/guides/troubleshooting/" },
          ],
        },
        {
          label: "Limitations & Contributing",
          items: [
            { label: "Rewriter Limitations", link: "/limitations/rewriter-limitations/" },
            { label: "Development", link: "/contributing/development/" },
            { label: "Architecture", link: "/contributing/architecture/" },
          ],
        },
      ],
    }),
  ],
});
