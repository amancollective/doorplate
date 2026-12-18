<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/doorplate-logo-on-dark.svg">
    <img src="assets/brand/doorplate-logo.svg" alt="Doorplate" width="320">
  </picture>
</p>

<p align="center"><b>A free link-in-bio page you own.</b><br>No account, no monthly fee, no tracking. One settings file, one fast page, free hosting.</p>

<p align="center">
  <a href="https://amancollective.github.io/doorplate/editor/"><b>Open the editor</b></a> ·
  <a href="https://amancollective.github.io/doorplate/">See a live example</a> ·
  <a href="#make-your-page">Make your page</a> ·
  <a href="docs/settings.md">All settings</a>
</p>

<p align="center">
  <a href="https://github.com/amancollective/doorplate/actions/workflows/test.yml"><img src="https://github.com/amancollective/doorplate/actions/workflows/test.yml/badge.svg" alt="Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-FF9B71" alt="MIT licence"></a>
</p>

![Four Doorplate pages, one in each theme: Coral, Plum, Sage and Iris](docs/themes.png)

## What it does

Doorplate makes the page people land on when they tap the link in your bio. Instead of a stack of plain buttons, it shows who you are, the thing you most want them to see, what you sell, and a clear next step.

- **Your name on a plate** at the top, with your photo or initials.
- **Social icons** that pick the right symbol from the link you paste.
- **Blocks you can put in any order:** a featured item, links, product cards, an email signup box and a short text.
- **Four designed themes** (Coral, Plum, Sage, Iris), or your own plate colour.
- **A visual editor** in your browser. Type on the left, watch the page change on the right.
- **Fast and private.** One small page with its fonts built in. No cookies, no trackers, nothing loaded from other companies.
- **Free hosting** on GitHub Pages or Netlify, at your own address if you have one.

## Make your page

Pick the way that suits you. Each takes about ten minutes.

### Option 1: In your browser, no GitHub needed

Best if you just want a page online today.

1. Open the **[Doorplate editor](https://amancollective.github.io/doorplate/editor/)**.
2. Change the name, the line about you, the photo and the theme. Add, remove or reorder the blocks.
3. Press **Download my page**. You get one file, `index.html`, with everything packed inside it.
4. Put it online for free. Either:
   - **Netlify:** make a free account at [netlify.com](https://www.netlify.com), put `index.html` in a folder on your computer, open [app.netlify.com/drop](https://app.netlify.com/drop) and drag the folder onto the page. Netlify gives you a web address straight away.
   - **GitHub Pages:** make a free account at [github.com](https://github.com), create a new public repository, choose **Add file > Upload files**, upload `index.html`, then go to **Settings > Pages** and pick **Deploy from a branch**, branch `main`. Your page appears at `https://your-name.github.io/repository-name/` within a minute or two.

Also press **Download settings** and keep `doorplate.json` somewhere safe. Next time, open the editor, press **Open settings file**, make your changes and download a new page.

### Option 2: Your own copy on GitHub, updated by saving one file

Best if you'll change your page often. Every time you save your settings, GitHub rebuilds and republishes the page for you.

1. Sign in to GitHub and press **Use this template > Create a new repository** at the top of this page. Make it **public** (free GitHub Pages needs that).
2. In your new repository, go to **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Open `doorplate.json`, press the pencil icon, change the words to yours and press **Commit changes**.
4. Wait a minute, then open the **Actions** tab to watch it publish. Your page is at `https://your-name.github.io/repository-name/`.

   If you see one red cross from before step 2, ignore it: that first run happened before Pages was switched on, and your next save publishes normally.

To change your page later, either edit `doorplate.json` again, or open `https://your-name.github.io/repository-name/editor/`. The editor loads your live settings. Make your changes, press **Download settings**, then upload the new `doorplate.json` to your repository with **Add file > Upload files**.

To use your own pictures, upload them to the `images` folder and write their names in the settings, like `"image": "images/my-photo.jpg"`.

### Option 3: Netlify, in one click

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/amancollective/doorplate)

Netlify copies this project into your GitHub account and publishes it. Then edit `doorplate.json` in your copy as in Option 2, and Netlify republishes each time you save.

### Option 4: On your own computer

You need [Node.js](https://nodejs.org) 20 or newer. Nothing else gets installed.

```bash
git clone https://github.com/amancollective/doorplate.git my-page
cd my-page
npm run dev
```

Open http://localhost:4321 for your page and http://localhost:4321/editor/ for the editor. The page rebuilds every time you save `doorplate.json`. When you're happy, `npm run build` writes the finished site to `dist/`, ready to upload anywhere.

## Your settings

Everything about your page lives in one file, `doorplate.json`. Here's a short one:

```json
{
  "name": "Juno Park",
  "tagline": "Small-batch ceramics from Portland",
  "avatar": "images/juno.jpg",
  "theme": "coral",
  "socials": ["https://instagram.com/junopark", "hello@junopark.com"],
  "blocks": [
    {
      "type": "featured",
      "label": "New drop",
      "title": "Speckled mug set",
      "price": "$48",
      "image": "images/mug-set.jpg",
      "button": "Buy",
      "url": "https://buy.stripe.com/your-link"
    },
    {
      "type": "links",
      "items": [
        { "title": "My website", "url": "https://junopark.com" },
        { "title": "Book a wheel class", "url": "https://cal.com/junopark" }
      ]
    }
  ]
}
```

| Setting | What it does |
| --- | --- |
| `name` | Your name or brand. Required. |
| `tagline` | One line under your name. |
| `avatar` | Your photo: a file in the folder or a full `https://` link. Leave it empty to show your initials. |
| `theme` | `coral`, `plum`, `sage` or `iris`. |
| `accent` | Your own plate colour, like `"#FF9B71"`. The text on it switches between dark and light to stay readable. |
| `socials` | Your profile links. Email addresses work too. |
| `blocks` | What's on the page, top to bottom: `featured`, `links`, `products`, `signup` and `text`. |
| `site` | Browser tab title, description for search and sharing, and your page's address. |
| `credit` | `false` hides the small "Made with Doorplate" link at the bottom. |
| `editor` | `false` leaves the editor out of your published site. |

Every block and option is explained in **[docs/settings.md](docs/settings.md)**, with examples.

If something in the file is wrong, Doorplate tells you in plain words which line to fix, for example `blocks[0].url: "htps//shop" isn't a link I can use. Start it with https://.`

## Selling, bookings and email

Doorplate stays a plain, fast page, so it hands those jobs to services you may already use:

- **Selling:** point a product's link at a checkout page, such as a [Stripe Payment Link](https://stripe.com/payments/payment-links), Gumroad, Lemon Squeezy, Etsy or your own shop.
- **Bookings:** link to your Cal.com or Calendly page.
- **Email signup:** the `signup` block sends the address straight to your email service (Buttondown, Kit, Mailchimp and most others give you a form address to paste in). See [docs/settings.md](docs/settings.md#signup).

## Your own web address

Both GitHub Pages and Netlify let you use a domain you own, like `junopark.com`, for free. Follow [GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site) or [Netlify's guide](https://docs.netlify.com/domains-https/custom-domains/), then put the address in `site.url` so search engines and link previews use it.

## Privacy

Your page sets no cookies and loads nothing from other companies. Fonts and pictures are served from your own site. The editor runs entirely in your browser: your draft is kept in that browser only, and nothing is uploaded anywhere until you choose to download it.

## Questions

**Is it really free?** Yes. Doorplate is open source under the MIT licence, and GitHub Pages and Netlify both host small pages like this for free.

**Can I see how many people click?** Not built in, on purpose, so the page stays private and fast. Netlify and most domain providers offer simple visit counts if you want them.

**Can I remove the "Made with Doorplate" link?** Yes, set `"credit": false`. Keeping it is a kind way to help other people find the project.

**Will my old link stop working if I move?** No. It's your page and your files. Take `doorplate.json` or the downloaded `index.html` anywhere.

## Want help?

Doorplate is made by **Aman Dudeja**. If you'd like it set up for you, a custom design for your brand, or a product like this built for your business, get in touch at **[amandudeja.com](https://amandudeja.com)**.

## Contributing

Ideas, bug reports and fixes are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). Brand files and rules for the logo are in [docs/brand.md](docs/brand.md).

## Licence

Doorplate's code is released under the [MIT licence](LICENSE): use it, change it and share it, for personal or business pages. The fonts in `assets/fonts` keep their own [SIL Open Font Licence](assets/fonts/README.md). The Doorplate name and logo are covered by the rules in [docs/brand.md](docs/brand.md#using-the-name-and-logo).
