# SharePlus

SharePlus is a frontend-only demonstration of an industrial resource-sharing network for businesses in Bengaluru, India. It helps connect underused resources with people and businesses that can put them to work.

## Run the demo

Open `index.html` in a browser, or serve this folder locally:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## What’s included

- Responsive homepage, resource categories, and a three-step overview.
- Search and category filters for illustrative Bengaluru resource listings.
- Resource detail dialogs and a demo login/sign-up flow.
- A listing form that adds new demonstration resources to the page for the current browser session.

No backend or API is used. New listings are not saved after reloading the page. Resource contact details and social links are illustrative. The site uses Google Fonts and publicly accessible Unsplash images.

## Files

- `index.html` — page structure and content
- `styles.css` — responsive visual design
- `app.js` — search, filters, dialogs, and demo form behavior

