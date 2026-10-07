# CMS for Next.js: which one to use, and when

A general selection guide. It is not a review of a specific repository.

Prices below come from public vendor pages where those pages are open, and are marked as a guide where the list price sits behind sales or moves often. Check the live pricing page before a contract. Headless CMS prices change more often than the content model.

## What “compatible with Next.js” means

Anything that can deliver content to the server works with the App Router. A production setup has five steps:

1. Model: types, fields, relations, languages.
2. Reads from Server Components. The query runs on the server, not in the browser.
3. Publish: a CMS webhook calls `revalidateTag` or `revalidatePath`.
4. Draft: `draftMode` plus a separate uncached query.
5. Media: the CMS CDN is listed in `images.remotePatterns`, and images go through `next/image`.

The gap between platforms is how many of those five steps are already built, who edits the content, and where the database lives.

Git-based CMS skip step 3: publishing is a commit and a deploy. Payload skips a separate HTTP hop: the Local API runs in the same process as the site.

## Five questions first

Answer these before comparing tables. The winner follows from the answers.

1. **Who saves the page.** A developer, a content editor, or a marketer who drags blocks.
2. **Where the database has to live.** With the vendor, in your Postgres, or in git.
3. **What the unit of content is.** A record (article, product, job) or a page assembled from sections.
4. **How many languages, and who translates them.** One language, a handful of locales, or a network of countries with their own publishing rules.
5. **Who is on call.** Nobody (SaaS), your team (self-host), or a PHP/.NET stack you already run.

If the first three answers are “editor, cloud, records”, start with Sanity or DatoCMS. If they are “developer, our Postgres, records and application users”, start with Payload. If they are “marketer, cloud, pages made of blocks”, start with Storyblok or Prismic.

## Short map

| Situation | Use | Second look | Leave aside |
| --- | --- | --- | --- |
| Content site, editors, schema in the repo | Sanity | DatoCMS | Contentful, WordPress |
| Next app, your database, admin in the same deploy | Payload | Strapi | Sanity, Storyblok |
| Marketing assembles landings from your components | Storyblok | Prismic, Builder.io | Payload, Keystatic |
| Multilingual site, locales are first-class, schema may live in a UI | DatoCMS | Sanity, Hygraph | Ghost, git-based CMS |
| Several front ends, your SQL, types clicked together in an admin | Strapi | Directus, Payload | Prismic |
| Postgres already exists and needs an admin on top | Directus | Payload | Contentful |
| Developers write all of the content | Keystatic, or MDX with no CMS | TinaCMS | Any SaaS above $100/month |
| The newsroom lives in WordPress and will stay there | Headless WordPress | — | A rewrite into Sanity for stack purity |
| Magazine, newsletter, membership | Ghost | Sanity, if the magazine is also a catalog | Strapi as a blogging engine |
| Store, product cards, cart | Shopify, or a CMS plus separate commerce | Crystallize, Saleor | Sanity as a replacement for catalog and checkout |
| Several teams, approvals, procurement, SLA | Contentful, Kontent.ai, Contentstack | Sitecore or AEM, if a DXP is already in the company | Any self-host “because it is free” |
| Content from several APIs, one graph | Hygraph | Uniform on top of a CMS you already chose | Another CMS “for the storefront” |
| Campaigns without a release, design system already in React | Builder.io or Makeswift | Plasmic | A second full CMS next to the first |

## Classes

### Schema in code, content in the cloud

**Sanity.** The schema is TypeScript in the repo, content lives in the Content Lake, and the React studio embeds in Next.js. Queries use GROQ. An HTTP API and GraphQL are available. Real-time collaboration, a strong image pipeline (crop, hotspot, CDN), typegen, drafts, and presentation for the App Router.

Use it for content sites and apps where developers change the model and editors change the text. It is the most even default when the data can live with the vendor.

Skip it when the database must stay in your environment, when the team will not use GROQ, or when a marketer needs a page builder rather than document fields.

Pricing, [sanity.io/pricing](https://www.sanity.io/pricing): Free stays free. 20 seats, Administrator and Viewer roles only, 2 datasets, 10,000 documents, 1 million CDN requests and 250,000 API requests a month, 100 GB of assets and 100 GB of bandwidth. Growth is $15 per seat per month, up to 50 seats, and adds Editor, Developer, and Contributor roles, with 25,000 documents. Usage above the included quotas is billed. Enterprise is custom.

Practical threshold: one trusted editor can work on Free as an administrator. A separate “edit content, do not touch the schema” role starts on Growth.

### CMS inside the Next.js app

**Payload.** Collections, access control, and the admin live in the same project. Data sits in Postgres, or another supported database. The Local API is called from Server Components with no separate server. REST and GraphQL exist for outside clients. The license is MIT, with no revenue cap. It is a CMS and an application framework: users, permissions, and your own collections.

Use it when Next.js is the product, not only the storefront: an account area, a catalog with business logic, content that cannot leave your network. Use it when you want one deploy and TypeScript from the field to the query.

Skip it for a simple marketing site if nobody will run the database, backups, and file storage. The editing UI is closer to a developer admin than to a studio for a large newsroom. There is no visual landing-page builder out of the box.

Cloud: the Payload team joined Figma in 2025 and kept the open-source core. New Payload Cloud projects are paused. The [cloud-pricing](https://payloadcms.com/cloud-pricing) page explains the pause. Existing Cloud projects keep running, with no public shutdown date. Plan a new project as self-host: Postgres, files, backups, on the same host as Next.js.

### A separate Node service

**Strapi.** Its own admin, REST and GraphQL, types you can build in a UI. Community is MIT. Next to Next.js it is a second service, with its own database and its own release.

Use it when the API serves a site, a mobile app, and outside integrations, when the team wants familiar CRUD, and when self-hosting matters more than sharing one codebase with the front end.

Skip it when the CMS exists for a single App Router site. You gain a second runtime and little preview. SSO, fine-grained roles, audit logs, and review workflows sit in the paid tier, outside Community.

Pricing, [strapi.io/pricing](https://strapi.io/pricing), Cloud per project per month: Starter $35 (100,000 API requests, 50 GB, the process sleeps when idle), Pro $90 (1 million requests, always on), Business $450 (99.9% SLA, daily backups). Self-hosted Community is $0 plus your infrastructure.

**Directus.** An admin and an API over SQL you already have. REST, GraphQL, realtime. The schema can mirror tables that existed before the CMS.

Use it when the data is already in Postgres and you need a panel, not a new “document” model. It fits internal tools and catalogs that match the application database.

Skip it as the first CMS for a greenfield marketing site. The license is source-available (MSCL), not OSI open source. Self-hosting is free under $5 million in annual revenue and 50 employees. Above that, a commercial license is required. Vendor materials list Cloud from $99 a month.

**Keystone, Apostrophe, Squidex, BCMS.** Real systems, and not the default.

- Keystone has a strong history in GraphQL and code. Check the release pace before you commit. For a new Next project, Payload and Strapi are the clearer Node choices.
- Apostrophe is Node with in-context editing. It fits when you want self-hosting and inline editing, and Payload feels too much like an admin panel.
- Squidex is an open-source headless CMS on .NET. Use it inside a .NET shop, not in a team that only writes Next.
- BCMS is a small open-source headless CMS. Worth a look when source code and a simple model are the point. A weak community makes it a risky only production system.

### SaaS with the schema in the UI

**DatoCMS.** A careful studio, records, blocks, and locales that behave like locales: their own publish state, permissions, and validation. CDA, CMA, and GraphQL.

Use it for a multilingual site when the schema can live in a UI and you do not want your own server. Three to five languages feel natural here.

Skip it when the schema must go through code review with the app, or when the record count is small and you already live in git.

Pricing, [datocms.com/pricing](https://www.datocms.com/pricing): Free includes 300 records, 5 locales, 1 collaborator, 10 GB of traffic, and 100,000 CDA calls a month. Professional starts at €149 a month billed annually, or €199 month to month: 100,000 records, the same 5 locales, 10 collaborators, 1 TB. An extra locale on Professional is €19 a month. 300 free records run out quickly once a collection is alive.

**Hygraph** (formerly GraphCMS). Native GraphQL and federation: external APIs can join one schema.

Use it when content is a graph of several sources and the team wants a single GraphQL endpoint.

Skip it for a site of a few collections. You would pay for a graph you do not use.

Pricing, [hygraph.com/pricing](https://hygraph.com/pricing): Hobby is $0, Growth is $199 a month. Their FAQ puts Enterprise roughly in the $32–300k a year range. That figure is negotiated.

**Contentful.** Mature roles, locales, apps, environments, and a name procurement already knows. REST and GraphQL. The schema lives in the UI.

Use it in a large content organization: many teams, many spaces, approvals, and a vendor that has to pass security review. Use it when the contract is already signed.

Skip it for a new small site. After the free tier, published comparisons put the paid entry in the hundreds of dollars a month ($300–500 depending on the write-up). There is no cheap middle tier on the public list. Confirm the number in the account. Also confirm how many locales the free tier includes. Three languages are a common reason the free plan fails.

**Kontent.ai and Contentstack.** The same class as Contentful: enterprise content operations, workflow, compliance. There is no public “$15 per editor” entry.

Use them when procurement is looking at an enterprise shortlist and the newsroom has a process, not one person in an admin.

Skip them to “just attach a blog to Next”.

**Agility CMS.** Pages plus structured content, sync aimed at SSG/ISR, .NET roots. A smaller ecosystem than Sanity or Contentful.

Use it when you specifically want a page model in SaaS and the team has already looked at Agility. For a fresh choice, Sanity, DatoCMS, or Prismic usually cover the same ground.

**ButterCMS.** A narrow API for a blog and pages.

Use it when you need a blog in a day and do not want to model a schema. Aggregated price lists put the start near $71 a month, plus a free tier. Confirm on [buttercms.com](https://buttercms.com) before you budget.

Skip it if you expect custom collections, files, roles, and several languages. You will outgrow it and move.

**Cosmic.** A small JavaScript headless CMS.

Use it for a prototype or a simple site if the team is already on it. As the default for a new production build it is thinner than Sanity, Payload, and DatoCMS: fewer ready App Router bridges, and fewer reasons to pick it on purpose.

### Visual page assembly

These win when the unit of content is a page of blocks. They lose when the unit of content is a record in a directory.

**Storyblok.** A visual editor over components that developers register. REST and GraphQL. Blocks, folders, locales, several channels.

Use it when marketing assembles campaigns and landings, and engineering owns the component library.

Skip it for a pure directory, a news feed, or documents. The visual editor becomes an extra layer.

Pricing, [storyblok.com/pricing](https://www.storyblok.com/pricing): Starter is $0, 1 seat, maximum 2. Growth is $99 a month billed monthly, or $90.75 billed annually, with 5 seats. An extra seat is $15, and the cap is 10 seats. Growth Plus is $349.

**Prismic.** Slices and Slice Machine. A strong Next path: slice types live next to the code, and the editor assembles the page.

Use it for agencies and marketing sites where a page is a composition of sections.

Skip it for dense relations between entities. A slice is a poor picture of a filterable catalog.

Pricing, [prismic.io/pricing](https://prismic.io/pricing), per repository billed annually: Free, Starter $10, Small $25, Medium $150, Platinum $675. Medium includes 25 users, 5 million API calls, and 500 GB of CDN.

**Builder.io.** A builder that renders your React components. It is a page layer, not a full replacement for a content model.

Use it when campaigns must ship without a deploy and the design system is ready to be registered as components.

Skip it as a second layout system beside sections you already wrote, unless someone has decided which source of the page is in charge. The public mid-tier price moves: there is a free trial tier, then usage or sales.

**Makeswift.** A visual editor aimed at Next.js. After the acquisition it sits in the Sitecore orbit. The feel is close to Webflow, with your components.

Use it for a Next marketing team that wants a visual editor and does not want a full DXP.

Skip it when the content is data, not a page canvas.

**Plasmic.** An interface editor with a path to code and to runtime. Stronger as a UI assembly tool than as an editorial CMS.

Use it when designers and marketing edit the same screens and the team will live inside its component model.

Skip it as the store for news, jobs, and site settings.

**Uniform.** A composition and personalization layer on top of one or more CMS products. It is not itself the CMS.

Use it when the content sources are already chosen and you need to assemble an experience from pieces, plus targeting. Skip it as the first CMS. The budget is enterprise.

**Webflow, headless mode.** A CMS API exists. The main product is a site Webflow hosts.

Use the API when design and content are already managed in Webflow and Next only reads the records.

Skip an empty Webflow project as the database for a Next design system you render yourself. You would pay for a builder you do not design in.

### Git and files

There is no CMS server. There is an editor that commits Markdown, MDX, YAML, or JSON.

**Keystatic.** Local mode and GitHub mode are free, with no vendor account. The studio embeds in Next. Markdoc, Markdown, YAML, JSON.

Use it when developers write, or editors will sign in through GitHub, and content history belongs in the repo.

Skip it for a client who updates news and files and does not want to see git. Binaries in the repo swell the history.

Cloud (collaboration without git friction) shows up in price roundups as Hobby $0, Solo $9, Team $29, Pro $79. Confirm on keystatic.com before paying. That ladder was not copied from a live pricing page into this guide.

**TinaCMS.** Visual editing of MDX next to the page. Git stays the source of truth. The cloud product softens collaboration.

Use it for a site that is already MDX and needs a click on the text.

Skip it for file collections and a complex model. Price roundups put paid Cloud near $24 a month. Confirm on tina.io/pricing.

**Decap CMS** (formerly Netlify CMS) and **Sveltia CMS.** Both are git-based. Keep Decap only if it is already installed. Start new git projects on Keystatic or Sveltia.

**Outstatic.** A small CMS for Next and MDX in the repo.

Use it for a blog or docs that developers maintain. Skip it as the platform for a multilingual corporate site.

**Front Matter, Velite, Content Collections, plain MDX.** There is no editor for a client.

Use them when the authors are the people who commit: documentation, an engineering blog, a ten-page brochure site.

Do not line-item them as a CMS in a client estimate.

**Contentlayer and Forestry.** Do not choose them. Contentlayer is unmaintained. Forestry is shut down.

### Familiar CMS products over an API

**WordPress.** REST and WPGraphQL. Faust.js targets Next. The core is GPL. PHP hosting is separate. Three languages usually mean WPML or Polylang.

Use it when the newsroom will not leave wp-admin, or the content is already in WordPress. The habit of the people matters more than stack purity.

Skip it for a new Next project that does not already have WordPress. You get two deploys, core and plugin updates, and a separate preview setup.

**Ghost.** A publishing platform: posts, authors, membership, newsletter. Content API, MIT core, and Ghost(Pro) hosting.

Use it when the product is a magazine or a membership blog.

Skip it as a general CMS. The “post” model holds site settings, catalogs, and locales poorly.

**Drupal.** JSON:API, with roles and workflow at the level of a government or a university.

Use it when Drupal is already there, or the permission requirements would lead you to it anyway.

Do not stand up Drupal for a Next brochure.

**Craft CMS.** A strong editor, fields and matrices, PHP, headless through GraphQL or the Element API.

Use it for content teams that already know Craft and want to keep that editor, with Next as the front end.

Skip it for a team that will not run PHP.

**Statamic and Kirby.** Statamic is Laravel, files or a database, a pleasant admin, and a headless mode. Kirby is a file-based PHP CMS.

Use them inside the matching PHP world. For a team whose runtime is only Node and Next, they add a language to maintain.

### Enterprise platforms

Procurement and the landscape you already have choose these. The storefront developer does not.

| Platform | When it fits |
| --- | --- |
| Sitecore, including XM Cloud | The organization is already on Sitecore, or it needs a DXP: personalization, analytics, marketing. There is a Next integration. Makeswift covers the lighter visual edge of this world |
| Adobe Experience Manager | An Adobe contract, a heavy authoring process, sometimes Edge Delivery. Not the starting CMS for a new Next site |
| Magnolia | Hybrid headless on Java, a large content estate |
| Bloomreach | Retail where content, search, and commerce are one experience |
| Uniform | Covered above: composition on top of other systems |

The budget for these platforms starts where the site pays for an implementation team. A small project gets nothing from them that Sanity, Payload, or Storyblok does not already cover.

### Commerce that gets mistaken for a CMS

**Shopify.** Storefront API, Hydrogen, pages, a blog, metaobjects. Use it when there is a catalog, a cart, and checkout, and content pages are secondary. Skip it as the CMS of a company that has no store.

**Saleor, Medusa, Commerce Layer.** Commerce engines. Product content can live in them or beside them in a real CMS. Do not replace an editorial workflow for articles and landings with them, unless the product is the whole site.

**Crystallize.** PIM plus content for product stories. Use it when the core is rich product data and storefronts, not a corporate blog.

### “A CMS made of what you already have”

**Notion and Airtable.** Familiar to non-developers, cheap, and weak at preview, webhooks, and publish permissions.

Use them for a prototype, an internal catalog, or a small site you are willing to rewrite.

Skip them for production with drafts, several languages, and a predictable cache.

**Supabase and a custom admin.** That is a backend you wrote.

Use it when “content” is really application data and a ready-made CMS would get in the way.

Skip it as a way to save a week at the start and then spend a year writing the editor, preview, and roles.

## Summary table

The Next column is how directly the platform sits on the App Router: 5 means a built SDK, preview, and types; 3 means an ordinary API you wire up yourself. It is not a product-quality score.

| CMS | Class | Where data lives | API | Next | Entry | Use when |
| --- | --- | --- | --- | --- | --- | --- |
| Sanity | Code + SaaS | Content Lake | GROQ, HTTP, GraphQL | 5 | $0, then $15/seat | Editors, schema in git |
| Payload | Inside Next | Your SQL | Local API, REST, GraphQL | 5 | $0 self-host, Cloud paused | Product and content in one deploy |
| DatoCMS | SaaS | Vendor | CDA, CMA, GraphQL | 4 | $0, then from €149/month | First-class locales, schema in the UI |
| Storyblok | Visual SaaS | Vendor | REST, GraphQL | 4 | $0, then $99/month | Marketing assembles pages |
| Prismic | Slices | Vendor | REST, GraphQL | 4 | $0, Medium $150/month | Agency landings made of sections |
| Strapi | Separate service | Your SQL | REST, GraphQL | 3 | $0 self-host, Cloud from $35 | Many API clients, GUI types |
| Hygraph | GraphQL SaaS | Vendor | GraphQL | 4 | $0, Growth $199/month | Federation of several sources |
| Contentful | Enterprise SaaS | Vendor | REST, GraphQL | 4 | Free, then hundreds of $/month | Procurement, roles, many teams |
| Directus | Admin over SQL | Your SQL | REST, GraphQL | 3 | $0 under the license threshold, Cloud from $99 | The tables already exist |
| Keystatic | Git | Repository | Files | 4 | $0 | Authors will use GitHub |
| TinaCMS | Git + visual MDX | Repository | Files, optional Cloud | 3 | Git $0, Cloud guide from $24 | The site is already MDX |
| WordPress | PHP + API | Your host | REST, WPGraphQL | 3 | $0 + hosting and plugins | The newsroom stays in wp-admin |
| Ghost | Publishing | Self-host or Pro | Content API | 3 | $0 self-host | Magazine and membership |
| Builder.io | Builder | Vendor | Content API | 3 | Free, then usage or sales | Campaigns without a release |
| Craft CMS | PHP | Your host | GraphQL, Element API | 3 | Craft license + hosting | The team is already on Craft |
| Drupal | PHP | Your host | JSON:API | 3 | $0 + operations | Heavy permissions, Drupal already exists |
| Kontent.ai | Enterprise | Vendor | Delivery API | 3 | Contract | Workflow of a large newsroom |
| Contentstack | Enterprise | Vendor | REST, GraphQL | 3 | Contract | Same class, the other vendor on the shortlist |
| ButterCMS | Narrow SaaS | Vendor | REST | 3 | Guide from about $71/month | A simple blog, and nothing more |
| Shopify | Commerce | Vendor | Storefront API | 4 for a storefront | Shopify subscription | A store, content is secondary |
| MDX / Velite | Files | Repository | Import at build | 5 for code | $0 | Authors are developers only |

## Languages

How you store a translation matters more than the CMS logo.

- **A field or a suffix on the record** (your own `language`, separate documents). Cheap, transparent in queries, easy to let drift: a missing translation, a different field set. Fits Sanity, and custom schemas in Payload and Strapi.
- **A locale as a platform object.** Its own draft state, permissions such as “this person edits German only”, validation per language. This is how DatoCMS, Contentful, Hygraph, and Kontent.ai work. Watch the free-tier locale cap. Three languages are sometimes already the paid line.
- **A folder or a file per language.** Natural for Keystatic, Tina, and MDX. Unnatural for someone without a repository.
- **A translation plugin.** WordPress (WPML, Polylang), Strapi i18n. It works. Plugin upkeep is part of the cost of ownership.

For one language the difference barely matters. For three or more, pick a platform where a locale cannot be forgotten in the query.

## Preview and cache

Editors trust a CMS when they see a draft on the real site before publish. Otherwise they edit blind and ask a developer to look at production.

That path is most complete in Sanity (draft mode, presentation, live updates), Storyblok and Prismic (the page of blocks inside their editor), and Builder.io and Makeswift (the canvas is the page). Payload preview is honest, and you build it. In Strapi, Directus, Hygraph, and DatoCMS, preview is a project task, not a checkbox on the plan. In a git CMS, a draft is a branch or an unsaved commit, which is a weak experience for a non-developer.

Next’s cache fails the same way on every platform: a query with no tag, a webhook that does not check a signature, and an image host missing from `remotePatterns`. That failure is not an argument for a particular CMS.

## Licenses that surprise people

- **Payload** is MIT. Cloud for new projects is paused. The core is alive. Hosting is yours.
- **Strapi Community** is MIT. The `ee` directories and enterprise features (SSO, audit, fine-grained roles, workflows) are licensed separately.
- **Directus** is source-available, not open source. Free self-hosting is capped by revenue and headcount.
- **Sanity, Contentful, DatoCMS, Storyblok, Prismic, and Hygraph** keep the data with the vendor. You can leave by exporting. You will rewrite queries and preview. The expensive rewrite is the pages already tied to the query language, not the records.
- **WordPress GPL** requires you to publish your changes to core and plugins if you distribute them. An ordinary site barely touches that. Translation plugins do touch the budget.

## Recommendations that have aged out

| Name | What to do |
| --- | --- |
| Netlify CMS / Decap | Do not install it on a new project. Keep it, or move to Keystatic / Sveltia |
| Forestry | Shut down |
| Contentlayer | Do not start new sites on it. Assemble files with Velite, Content Collections, or plain MDX |
| GraphCMS | Look up Hygraph. Same product after the rename |
| A single “best CMS” with no mention of who edits | Discard it. The winner depends on the five questions at the top |

## How to choose in practice

1. Drop every class that contradicts the five answers. If the database must be yours, Sanity is out, so do not score it against Payload. If a marketer assembles pages, Keystatic is out, so do not score it against Storyblok.
2. Keep two finalists in the same class. Typical pairs: Sanity and DatoCMS, Payload and Strapi, Storyblok and Prismic, Keystatic and MDX.
3. On the finalists, check four things on the current price page: editor count, locale count, drafts, and where images live, including the price of an extra gigabyte.
4. Build one content type and one page with preview. If preview does not come together in a day, the platform is not chosen yet for an editorial team, however polished the admin looks.
5. Plan the exit before a year of content lands: export of records and images has to be obvious up front.

## Sources

- [Sanity Pricing](https://www.sanity.io/pricing)
- [Storyblok Pricing](https://www.storyblok.com/pricing)
- [Prismic Pricing](https://prismic.io/pricing)
- [Strapi Pricing](https://strapi.io/pricing)
- [Hygraph Pricing](https://hygraph.com/pricing)
- [DatoCMS Pricing](https://www.datocms.com/pricing)
- [Payload Cloud](https://payloadcms.com/cloud-pricing) and [Figma on Payload joining](https://www.figma.com/blog/payload-joins-figma/)
- Directus license: MSCL, and the $5 million revenue / 50 employee threshold, in vendor materials

Confirm on the live pricing page before you spend money: Contentful (paid entry after free), ButterCMS, Tina Cloud, Keystatic Cloud, Builder.io, Makeswift, Agility, Cosmic, and enterprise platforms with no public price.
