# n8n-nodes-creator-insights

Official n8n community node connecting n8n workflows and AI Agents directly to all **live Creator Insights MCP & REST tools** (`https://api.creatorinsights.in/api/v1`).

## Setup

1. Generate an API key at [Creator Insights MCP Hub](https://dashboard.creatorinsights.in/apps/mcp).
2. Add **Creator Insights API** credentials in n8n using your key (`x-api-key`).
3. Add the **Creator Insights** node to any workflow or connect it as an AI Agent tool (`usableAsTool: true`).

## Operations

- **Execute Tool**: Dynamically lists all live tools from `/api/v1/tools` and executes any tool via `POST /api/v1/tools/:toolName`.
- **List Available Tools**: Discover tools by platform or keyword.
- **Get Account Status & Credits**: Check key validity, organization, and remaining credits.

Documentation: https://creatorinsights.mintlify.site
