# Foodtrein

![Foodtrein’s dark-mode weekly meal planner on a laptop beside the light-mode profile setup on a phone](docs/foodtrein-mockup.jpg)

Foodtrein builds a seven-day Indian meal plan for one adult using a food budget, dietary preference and cooking time. Set a daily budget in rupees or enter a monthly amount to divide across 30 days.

Choose vegetarian or non-vegetarian meals, exclude ingredients, and adjust prices to match your local shops. Open any meal for quantities and preparation steps. Swapping a dish updates the day's nutrition estimates and the weekly grocery checklist.

## Live demo

After deployment, the [GitHub Pages project URL](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) has the format `https://<owner>.github.io/<repository>/`. For a repository named `Foodtrein`, use `https://YOUR-USERNAME.github.io/Foodtrein/`. Replace the placeholders with your GitHub account and the exact repository name. **Settings → Pages → Visit site** shows the actual URL.

Meal planning, nutrient calculations, grocery lists, settings and price editing run in the browser. GitHub Pages serves static files. Visitors need no Python server, API key or account.

## Run locally

### Preview GitHub Pages without Python

With Node.js 22 or newer, open the project folder and run the following in a terminal.

```sh
node scripts/pages.cjs
```

Open [the static preview](http://127.0.0.1:8087/Foodtrein/). This serves the same file list as the deployment from a project subdirectory. It uses the checked-in `prices.json` for both initial loading and **Refresh prices**. No npm install is required.

In VS Code, choose **File → Open Folder** and select the whole project. Choose **Terminal → Run Task → Preview GitHub Pages**. Save edits and refresh the browser. Use **Control+C** in the task terminal to stop it.

### Optional preview with a live government price lookup

To fetch the government report on demand from your own computer, use Python 3.9 or newer. In VS Code on macOS, **⌘⇧B** runs the existing **Run Foodtrein** task on [port 8086](http://127.0.0.1:8086/). Alternatively, run the following from the project folder and open [port 8085](http://127.0.0.1:8085/).

```sh
python3 serve.py
```

Opening `index.html` via `file://` skips JSON fetching and uses sample prices. Use an HTTP preview to test the full site.

## Time per meal

Choose **15 min**, **30 min** or **Custom** in preferences or above the weekly plan. Custom time accepts whole minutes from 8 for vegetarian plans or 12 for non-vegetarian plans, up to 120. These minimums reflect the fastest full set of recipes for each diet.

The limit includes prep and cooking for one dish. The time above the meal cards adds up all four dishes. A larger limit opens up longer recipes. Budget, diet, ingredient exclusions and nutrition targets can still favour the same meals. Some recipes require two burners or overnight soaking. Soaking is listed separately.

## Grocery prices

The [Department of Consumer Affairs](https://fcainfoweb.nic.in/default.aspx) publishes [daily all-India retail averages](https://fcainfoweb.nic.in/Reports/DB/DBprices.aspx). Foodtrein uses the report for rice, atta, masoor dal, besan, sunflower oil, tomatoes, bananas, milk and eggs. The app converts a dozen eggs to a per-egg price and uses rupees per litre for milk and per kilogram for other foods. Prices at individual shops can differ. Every other ingredient has an editable estimate.

- **Grocery list → Refresh prices** checks the latest published snapshot on GitHub Pages. With `serve.py` the button contacts the government source through the local server and reuses successful results for one minute.
- **Food prices** lets you override rates. Refreshing keeps your edits. **Reset edits** restores the available report and estimates. Updated prices can change which meals fit the budget.
- The app displays the report date and flags reports older than two days. Failed downloads leave the current prices in place. To update the repository's copy manually, run `python3 scripts/update_prices.py` before starting the preview.

## Publish on GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) runs on pushes to `main`, on manual request and twice daily at approximately 18:17 and 22:17 IST. GitHub Actions runs the Python price importer during the build. The browser only requests the published `prices.json`. The refresh button cannot run the importer on GitHub Pages or obtain shop-specific quotes. A scheduled import failure leaves the previous deployment online. A push or manual deployment falls back to the dated repository copy if fetching fails.

The workflow tests the app and assembles `_site/` from an explicit list of HTML, CSS, JavaScript, JSON, images, fonts, font licences and the empty `.nojekyll` marker. It does not serve development scripts, editor settings or tests. Files committed to a public repository remain visible in its source tree. [Scheduled runs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) may be delayed, and GitHub disables them after 60 days of inactivity in public repositories. Check the report date in the grocery list and re-enable the workflow under **Actions** if needed.

### First push

Before a public commit, review the staged files and run `git var GIT_AUTHOR_IDENT` locally to check the name and email Git will record. To keep your personal address private, copy your GitHub-provided noreply address from [email settings](https://github.com/settings/emails) and [set your commit email](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) in this repository with `git config user.email "YOUR-GITHUB-NOREPLY-ADDRESS"`.

For a new **public** repository named `Foodtrein`, run the following from this folder with [GitHub CLI](https://cli.github.com/). Skip login if already signed in with workflow permissions.

```sh
gh auth login --web --scopes workflow
git add .gitignore .nojekyll .github/workflows/pages.yml .vscode/tasks.json README.md index.html style.css app.js planner.js nutrition.js market.js prices.json serve.py scripts/pages.cjs scripts/test_prices.py scripts/update_prices.py test.cjs assets/
git status --short
git diff --cached --stat
git commit -m "Add Foodtrein meal planner"
gh repo create Foodtrein --public --source=. --remote=origin --push
```

If you already created an empty repository on GitHub, replace the final command with the following, substituting your username and repository name.

```sh
git remote add origin https://github.com/YOUR-USERNAME/Foodtrein.git
git push -u origin main
```

### Enable Pages once

1. In the GitHub repository, open **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Open **Actions → Publish Foodtrein → Run workflow**, select **main** and run it. This also retries a first push that happened before Pages was enabled.
4. When deployment finishes, use **Visit site** on the Pages screen. The default project URL is `https://YOUR-USERNAME.github.io/Foodtrein/`.

Use [GitHub’s custom workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) for more details. Publishing from the branch root alone serves the checked-in snapshot without scheduled price updates.

## Project files

| Path | Purpose |
| --- | --- |
| `index.html` | Profile, meal preferences and planner entry point |
| `style.css` | Responsive layout, themes and print styles |
| `nutrition.js` | Nutrient references and ingredient estimates |
| `planner.js` | Recipes, sample prices and menu selection |
| `app.js` | Navigation, meal swaps, nutrition displays and shopping list |
| `market.js` and `prices.json` | Price validation, unit conversion and dated retail averages |
| `scripts/pages.cjs` | Static file list, project-path preview and Pages packaging |
| `scripts/update_prices.py` and `scripts/test_prices.py` | Price importer and offline tests |
| `serve.py` | Local preview with price refresh |
| `.github/workflows/pages.yml` | Scheduled price downloads and site deployment |
| `assets/` | Generated food imagery, logo, fonts and font licences |
| `test.cjs` | Local checks for planning logic and site assets |

For a local release check, run `node test.cjs`, then `node scripts/pages.cjs --build`. The latter writes the static deployment to the ignored `_site/` folder. Run `python3 -B -m unittest scripts.test_prices` to test the optional importer offline.

## Data and limitations

The app calculates the plan in the browser. Age, weight, sex and calculated targets clear on reload. Foodtrein uses `localStorage` keys `foodtrein` and `foodtreinTheme` for budget, preferences, prices, swaps, grocery checks and theme. Blocking storage keeps these changes in memory only. [Browser storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) is scoped to the origin. Local preview ports and the live site keep separate settings. Other projects served from the same GitHub Pages hostname share the origin. There is no account or cross-device sync.

The planner uses [ICMR–NIN recommendations](https://nin.res.in/rdabook/brief_note.pdf), [older adult reference values](https://www.egyankosh.ac.in/bitstream/123456789/72333/1/Unit-16.pdf#page=8) and [USDA FoodData Central](https://fdc.nal.usda.gov/) ingredient data. It estimates selected nutrients for healthy adults aged 19 and over, outside pregnancy and breastfeeding. Calories are not personalised. Cooking losses, ingredient substitutions and local prices can affect the estimates. See **Sources and calculation notes** in the planner for details.

Food images are illustrative. The bundled fonts include their licences for [DM Sans](assets/DM-Sans-LICENSE.txt) and [Newsreader](assets/Newsreader-LICENSE.txt).
