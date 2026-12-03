services:
  cocpit:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      PORT: "3000"
      COCPIT_MAIN_DOMAIN: "{{mainDomain}}"
    volumes:
      - ./cocpit.config.ts:/app/cocpit.config.ts:ro
    restart: unless-stopped
