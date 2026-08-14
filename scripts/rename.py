import re
import os

files = [
    "src/App.tsx",
    "src/pages/Landing.tsx",
    "src/pages/Login.tsx",
    "src/pages/Signup.tsx",
    "src/components/AuthShell.tsx",
    "src/views/ProfileView.tsx",
    "src/components/HelperDetail.tsx",
    "src/views/PostView.tsx",
    "src/views/HomeView.tsx",
    "src/components/TaskDetail.tsx",
    "db/seed.ts",
]

replacements = [
    ("KaamConnect", "Nirikshya"),
    ("HandCoins", "ClipboardCheck"),
]

for f in files:
    path = f
    if not os.path.exists(path):
        print(f"SKIP {path}")
        continue
    with open(path, "r", encoding="utf-8") as fh:
        content = fh.read()
    original = content
    for old, new in replacements:
        content = content.replace(old, new)
    if content != original:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(content)
        print(f"UPDATED {path}")
    else:
        print(f"OK {path}")

# Special replacement for App.tsx orange span -> blue
app_path = "src/App.tsx"
with open(app_path, "r", encoding="utf-8") as fh:
    app = fh.read()
app = app.replace('text-[#f04e23]', 'text-[#4A90E2]')
with open(app_path, "w", encoding="utf-8") as fh:
    fh.write(app)
print("FIXED App.tsx accent color")

# Also update index.html description/title/theme-color
html_path = "index.html"
with open(html_path, "r", encoding="utf-8") as fh:
    html = fh.read()
html = html.replace("KaamConnect", "Nirikshya")
html = html.replace('#16162a', '#4A90E2')
if 'fonts.googleapis.com' not in html:
    html = html.replace(
        '</head>',
        '    <link rel="preconnect" href="https://fonts.googleapis.com">\n    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">\n  </head>'
    )
with open(html_path, "w", encoding="utf-8") as fh:
    fh.write(html)
print("FIXED index.html")

print("Done")
