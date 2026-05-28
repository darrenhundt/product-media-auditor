# product-media-auditor

A Shopify App Home UI extension that scans a store's product catalog and surfaces products with fewer than a configurable number of images. Built with Preact and Polaris web components — no backend required.

## What it does

- Queries the Admin GraphQL API via the `shopify:` protocol (session token injected by the extension runtime)
- Paginates through the full product catalog using cursor-based pagination
- Filters to `IMAGE` mediaContentType only
- Displays flagged products in a table with a direct link to each product's media tab in the Shopify admin
- Configurable minimum image threshold (1–5) via a dropdown

## Requirements

- Node.js 18+
- Shopify CLI: `npm install -g @shopify/cli`
- A Shopify Partner account with an app created in the Partner Dashboard

## Deployment

**1. Create an app in the Shopify Partner Dashboard**

Go to [partners.shopify.com](https://partners.shopify.com), create a new app, and copy the client ID from the app settings.

**2. Set your client ID**

In `shopify.app.toml`, replace the placeholder with your real client ID:

```toml
client_id = "YOUR_CLIENT_ID_HERE"
```

**3. Install dependencies**

```shell
npm install
```

**4. Deploy**

```shell
shopify app deploy
```

This will push the extension to your app and prompt you to release it. Once released, install the app on the target store from the Partner Dashboard.

## Local development

```shell
shopify app dev
```

The CLI will connect to your app, open a tunnel, and load the extension in your dev store's App Home.
