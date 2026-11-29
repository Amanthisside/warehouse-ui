# AI usage

I used Claude Code as a coding assistant. I made the product and design decisions, reviewed the output, and set up hosting and deployment myself.

- **Design:** I chose the stack, the Harbor theme, and the look of the login page and loader. The hero images were made in Canva by me.
- **Data model:** I reviewed and simplified the tables the assistant proposed.
- **Corrections:** I rejected and redid several results, including a login redesign that did not match my component, cut-off map labels, dull dark-mode buttons and dark skeleton loaders in light mode.
- **Tests:** I wrote the first Playwright test (the sign-in redirect) and thoroughly went through the setup & functionality. The suite was written with AI assistance - with me reviewing and unit testing each test case during implementation.

**How I checked it:** I ran the app locally and on the hosted stack, tried each role by hand, checked the Swagger docs against the endpoints, and ran the API and Playwright tests. Seeded history was compared with the dashboard numbers.

**Remaining uncertainty:** the Playwright suite was largely generated and may need selector fixes as the UI changes; hosted free tiers may be slow after idle.

Third-party assets: GSAP, Ant Design, Tailwind CSS, framer-motion, Inter and Dancing Script (via Fontsource).
