# Doorplate settings

Your whole page is described by `doorplate.json`. This page lists every setting. If you'd rather not edit the file by hand, the editor (`/editor/` on your site) writes it for you.

A few rules for the file itself:

- Words go in "double quotes".
- Items are separated by commas, but there's no comma after the last one in a list.
- `[ ]` holds a list, `{ }` holds a group of settings.

If the file has a mistake, the build stops and tells you the line or the setting to fix.

## The basics

| Setting | Example | Notes |
| --- | --- | --- |
| `name` | `"Juno Park"` | Required. Up to 80 characters. |
| `tagline` | `"Small-batch ceramics from Portland"` | Up to 160 characters. |
| `avatar` | `"images/juno.jpg"` | A picture file in your folder, or a full `https://` link. Square pictures look best. Leave it as `""` to show your initials instead. |
| `theme` | `"coral"` | `coral`, `plum` (dark), `sage` or `iris`. |
| `accent` | `"#FF9B71"` | Optional. Replaces the theme's plate colour. Use a six-digit colour code. |
| `credit` | `true` | `false` hides "Made with Doorplate" at the bottom. |
| `editor` | `true` | `false` leaves the editor out of your published site. |

## Social icons

A list of links. Doorplate picks the icon from the address: Instagram, YouTube, X, TikTok, LinkedIn, GitHub, Spotify, Facebook, Threads, Pinterest, Twitch and Discord. Email addresses and phone numbers (`tel:+15551234567`) work too. Anything else gets a globe.

```json
"socials": [
  "https://instagram.com/junopark",
  "hello@junopark.com",
  { "url": "https://junopark.substack.com", "label": "Newsletter" }
]
```

Use the `{ "url": ..., "label": ... }` form to set the name screen readers announce, or `"icon": "email"` to choose the icon yourself.

## Blocks

`blocks` is a list. The page shows them top to bottom in the order you write them. Every block has a `type`.

### featured

One thing you most want visitors to see.

```json
{
  "type": "featured",
  "label": "New drop",
  "title": "Speckled mug set",
  "note": "Two mugs, glazed by hand. Ships in a week.",
  "price": "$48",
  "image": "images/mug-set.jpg",
  "button": "Buy",
  "url": "https://buy.stripe.com/your-link"
}
```

`title` and `url` are required. `button` defaults to "Open". `price` is shown exactly as you write it, so add the currency yourself.

### links

A list of buttons.

```json
{
  "type": "links",
  "title": "Elsewhere",
  "items": [
    { "title": "My website", "url": "https://junopark.com" },
    { "title": "Wholesale", "note": "For shops and cafes", "url": "mailto:hello@junopark.com" },
    { "title": "Glaze guide (free PDF)", "url": "files/glaze-guide.pdf" }
  ]
}
```

`title` (the heading above the list) is optional. A link can point to a file in your folder, like the PDF above, and Doorplate publishes the file with your page.

### products

Picture cards in two columns, for things you sell.

```json
{
  "type": "products",
  "title": "Shop",
  "items": [
    { "title": "Glaze guide (PDF)", "price": "$12", "image": "images/guide.jpg", "url": "https://yourname.gumroad.com/l/guide" },
    { "title": "Wheel class", "note": "Saturdays, 10 am", "image": "images/class.jpg", "url": "https://cal.com/junopark/class" }
  ]
}
```

Each item needs a `title` and a `url`. `price`, `note` and `image` are optional. Pictures in a 4:3 shape fill the card best.

### signup

A box where visitors leave their email address. The address goes straight to your email service; Doorplate never sees it.

```json
{
  "type": "signup",
  "title": "First look at new drops",
  "note": "One short email when a new batch is out.",
  "action": "https://buttondown.com/api/emails/embed-subscribe/YOUR-USERNAME",
  "field": "email",
  "button": "Join"
}
```

- `action` is the form address from your email service. Look in its settings for "embed form" or "HTML form" and copy the address after `action=`.
- `field` is the name the service uses for the email box. It's almost always `email`. Mailchimp uses `EMAIL`. Kit uses `email_address`.
- `hidden` (optional) adds extra fields your service asks for, like `{ "embed": "1" }`.
- `method` is `post` unless your service says `get`.

When someone signs up, your service's own thank-you page opens in a new tab.

### text

A short paragraph, like a bio. Line breaks in the text are kept (write them as `\n`).

```json
{ "type": "text", "title": "About", "text": "I make everyday pots in a garage studio.\nEvery piece is thrown and glazed by me." }
```

## Page details

```json
"site": {
  "title": "Juno Park · Ceramics",
  "description": "Small-batch ceramics, classes and glaze guides.",
  "url": "https://junopark.com",
  "language": "en"
}
```

| Setting | Notes |
| --- | --- |
| `title` | The browser tab and link previews. Defaults to your name. |
| `description` | Shown by search engines and link previews. Defaults to your tagline. |
| `url` | Your page's address once it's live. Helps search engines and previews. |
| `language` | The page's language code, like `en`, `es` or `fr-CA`. Helps screen readers. Defaults to `en`. |

## Links Doorplate accepts

- `https://` and `http://` addresses
- Email: `mailto:you@example.com`, or just `you@example.com`
- Phone: `tel:+15551234567`
- Files in your folder, like `images/me.jpg` or `files/guide.pdf`
- A plain domain like `junopark.com` becomes `https://junopark.com`

For safety, Doorplate refuses `javascript:` links and anything else that could run code on your page.
