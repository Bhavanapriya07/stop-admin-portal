# Smart Tourism Operations Platform

A custom Frappe v15 application to manage and automate tourism operations.

## Features

- **Smart Tourism Operations Platform Workspace**: The administrator landing page with dynamic shortcuts, live activity feed, map, today's summary, and KPI placeholders.
- Built following standard Frappe v15 design conventions and best practices.

## Installation

1. Clone this repository inside your bench's `apps` folder.
2. Install the app on your site:
   ```bash
   bench --site [your-site] install-app tourism_operations
   ```
3. Run migrations to sync the workspace configuration:
   ```bash
   bench migrate
   ```
