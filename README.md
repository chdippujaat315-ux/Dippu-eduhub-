# DIPPU EDUHUB (Stage 1)
## Setup
1. supabase.com: New project.
2. SQL Editor: paste schema.sql, Run (once).
3. Project Settings > API: copy Project URL and anon/publishable key into config.js.
4. github.com: New repository, Add file > Upload files (all files, unzipped), Commit.
5. vercel.com: Add New > Project > import the repo. Framework "Other", no build command, Deploy.
6. Supabase > Authentication > URL Configuration: set Site URL to your live address.
7. Register on your site, then run in SQL Editor:
   update profiles set role='admin' where id=(select id from auth.users where email='YOUR_EMAIL');
Environment variables: none. config.js holds only the public key; security comes from database policies.
Custom domain: Vercel > Project > Settings > Domains, then add the DNS records shown at your domain seller.
## Test
Home, each category, search, register, login, logout. As student: no upload form. As admin: upload, download, delete.
