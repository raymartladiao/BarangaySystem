# Barangay Management System (GitHub Pages + Supabase)

Files: `index.html` (the website), `schema.sql` (database tables and security rules).

## 1. Create the database (free)
1. Sign up at supabase.com and create a new project.
2. Open **SQL Editor > New query**, paste all of `schema.sql`, click **Run**.
3. Open **Authentication > Providers > Email** and turn **off** "Confirm email" (easier for residents; optional).
4. Open **Project Settings > API**. Copy the **Project URL** and the **anon public** key.

## 2. Connect the website
Open `index.html`, find the two lines near the top of the script and paste your values:
`SUPABASE_URL="..."` and `SUPABASE_KEY="..."` (the anon key is meant to be public; the security rules protect the data).

## 3. Put it on GitHub Pages
1. Create a GitHub repository, upload `index.html` (drag and drop in the browser works).
2. **Settings > Pages > Deploy from a branch > main / root > Save.**
3. After a minute your site is at `https://YOUR-USERNAME.github.io/REPO-NAME/`.

## 4. First use
Open the site and click **Create an account**. The first account becomes the admin, so do this yourself before sharing the link. Residents then create their own accounts and register their details.
