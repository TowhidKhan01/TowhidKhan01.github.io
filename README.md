# Towhid Khan – Portfolio

```
towhid-portfolio/
├── index.html        ← page structure only
├── css/
│   └── styles.css    ← all styling (colours at the top)
├── js/
│   ├── data.js       ← YOUR CONTENT: profile, projects, jobs, education
│   └── script.js     ← animations and interactivity (no need to touch)
└── images/           ← logos, photos, videos, CV
```

## Run it in VS Code
1. **File → Open Folder** and choose `towhid-portfolio`.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

## Add a project (two ways)

**A. With forms (easiest).** Open the site with `?edit` at the end of the address:
- Live Server: `http://127.0.0.1:5500/index.html?edit`
- Online: `https://towhidkhan01.github.io/?edit`

Click **Edit projects** → **+ Add** and fill in the form. Then click **Download data.js** and replace `js/data.js` with the downloaded file. Upload it to GitHub and the live site updates.
(Visitors never see edit mode unless they type `?edit`. Changes made in edit mode only go public when you replace `data.js`.)

**B. In VS Code.** Open `js/data.js`, find `"projects": [`, copy one `{ ... }` block, paste it after a comma and change the text.

## Logos, photos, CV
Put the files in `images/`, then use the path, e.g. `"logo": "images/aurora.png"`, `"photo": "images/me.jpg"`, `"file": "images/cv.pdf"`.

## Put it online with GitHub Pages
1. Create a public repository named `TowhidKhan01.github.io`.
2. Upload everything in this folder, keeping the folders as they are.
3. Go to **Settings → Pages**, choose branch `main` and folder `/ (root)`, then click **Save**.
4. After a minute or two the site is live at `https://towhidkhan01.github.io`.
