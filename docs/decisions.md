# Decisions

One place for what the team has decided and what is still open.

- Nobody closes an open item alone. That includes AI agents.
- Until an item is closed, use its temporary value.
- When the team decides, move the item to Decided with the date and the reason.
- To change a decision, ask the team first, then update its row.

## Open

Owners and dates are proposals until the team agrees. The name, logo, colors and page
style are only a sample to start with. They can still change at the end of the project.

| Topic | Options | Temporary value | Owner | Decide by |
|---|---|---|---|---|
| Name | Beloma, or one from the poll | Beloma | Arman | 13 Dey |
| Logo | Drawn after the name is chosen | Beloma logo in the primary color | Sina | 13 Dey |
| Colors | Turquoise palettes 1 to 8 | Turquoise and navy, palette 1, in `index.css` | Arman | 13 Dey |
| Page style | Styles 1 to 4 | Calm style with thin borders, in `design-sample.png` | Sina | 13 Dey |
| Reference pages | Home, product list, seller products | Home page and `design-sample.png` | All | 8 Dey |
| Schedule | Keep it, or move a day | `schedule.md`, approved by Arman | All | In the base PR |
| Prettier | Keep it, or remove it | Installed in the base branch | All | In the base PR |
| Extra credit | Related products, live tracking, stock alerts | Not in phase 1 | All | After phase 1 |

## Decided

| Date | Decision | Reason |
|---|---|---|
| 5 Dey | Finish phase 1 by 14 Dey. The deadline is 15 Dey | Leaves one day for problems |
| 5 Dey | The font is Vazirmatn, the regular version, not Soft | All three voted for Vazirmatn |
| 5 Dey | Cart items point to a product variant | Each variant has its own price and stock |
| 5 Dey | Merge commits, not squash | Keeps each person's commits visible |
| 5 Dey | Short comments where they help | The code must be easy to understand |
| 5 Dey | No new library without the team's agreement | Keeps the project simple |
| 5 Dey | Each kind of data has one storage key and clear owners | Different keys break the site without a conflict |
| 5 Dey | Guests can use the cart and sign in before checkout | Works like real shops and needs little code |
| 5 Dey | The task division in `tasks.md`, with M5 moved to Arman | All three agreed. The work is more even |
| 5 Dey | Campaigns are only managed in phase 1. They do not change the price in the shop | The phase 1 spec asks only for the admin page |
| 5 Dey | The six rules in `conventions.md`, Ready for phase 2 | Connecting Django changes only the `*Api.ts` files |
| 6 Dey | A general shop: mobile, audio, clothing and home | Shows both color and size, and fits a marketplace. No special fields for each kind of product |
