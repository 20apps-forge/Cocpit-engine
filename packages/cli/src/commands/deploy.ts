import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Command } from "commander";

export const deployCommand = new Command("deploy")
  .description("Deploy your Cocpit setup")
  .option("--target <target>", "Deploy target: cloudflare | docker | vps", "cloudflare")
  .action((opts: { target: string }) => {
    const wranglerPath = join(process.cwd(), "wrangler.toml");
    const hasWrangler = existsSync(wranglerPath);

    switch (opts.target) {
      case "cloudflare": {
        if (!hasWrangler) {
          console.error("wrangler.toml not found. Use the cloudflare-worker template first.");
          process.exit(1);
        }
        console.log("Deploying to Cloudflare Workers...");
        console.log("Run: pnpm wrangler deploy");
        break;
      }
      case "docker": {
        console.log("Building and deploying Docker image...");
        console.log("Run: docker compose -f docker/docker-compose.yml up -d --build");
        break;
      }
      case "vps": {
        console.log("Deploying to VPS...");
        console.log(
          "See infrastructure/nginx/cocpit.conf and infrastructure/coolify/deployment.md",
        );
        break;
      }
      default:
        console.error(`Unknown deploy target: ${opts.target}`);
        process.exit(1);
    }

    void readFileSync; // reserved for future config checks
  });
