# Laura Raiff's website

## Put it online (once)

1. Install [GitHub Desktop](https://desktop.github.com) and sign in.
2. Choose **File > Add Local Repository**, pick this folder, and accept the offer to **create a repository** here. Name it `YOUR-USERNAME.github.io` (your own GitHub username, lower case).
3. Click **Publish repository** and untick **Keep this code private**. GitHub's free plan only publishes websites from public repositories.
4. On github.com, open the repository, then **Settings > Pages**, and set **Source** to **GitHub Actions**.
5. Open the **Actions** tab, choose **Publish site**, and click **Run workflow**. (A first run that failed before step 4 is normal.)

In a minute or two the site is at `https://YOUR-USERNAME.github.io`.

## Change something

Edit the file, then in GitHub Desktop click **Commit to main** and **Push origin**. The site updates itself. You can also edit files directly on github.com.

| To change | Edit |
| --- | --- |
| Home page text, email, links | `content/site.yml` |
| Research projects | `content/research.yml` |
| Papers (Home, Research and CV pages) | `content/publications.yml` |
| Conference presentations | `content/talks.yml` |
| Rest of the CV page | `content/cv.yml` |
| The CV people download | replace `files/Laura_Raiff_CV.pdf`, keeping the name |
| Photo series, titles, descriptions, home page picks | `content/photography.yml` |

Keep the indentation as you find it. If a text contains a colon followed by a space, put quotes around the whole text. If an update doesn't appear, the **Actions** tab shows what went wrong.

## Add photos

Drop JPGs into `photos/self-portraits` or `photos/outside`. For a photoshoot with its own page, make a subfolder, such as `photos/outside/arboretum/`, and name the picture you want on the front `cover.jpg`. They appear in file name order, so start names with `01-`, `02-` and so on. The "Photo to come" panels disappear once a series has a picture. For a new series, make a new folder in `photos` and add it to `content/photography.yml`.

**The files in `photos` are public too.** The website shows smaller copies with camera and location data removed, but anyone can open the originals in the repository. Export copies about 2400 pixels on the long side, with location data removed, and keep the full-size files elsewhere.

## Preview on your computer (optional)

Install [Node.js](https://nodejs.org) 22 or newer, then run `npm install` and `npm start` in this folder.
