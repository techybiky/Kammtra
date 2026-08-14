import re
import os

files = [
    "src/App.tsx",
    "src/views/HomeView.tsx",
    "src/pages/Landing.tsx",
    "src/components/AuthShell.tsx",
]

for f in files:
    path = f
    with open(path, "r", encoding="utf-8") as fh:
        content = fh.read()
    original = content
    # Match both class= and className=
    content = re.sub(r'Kaam<span\s+class(Name)?="[^"]*">Connect</span>', 'Nirikshya', content)
    if content != original:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(content)
        print(f"FIXED {path}")
    else:
        print(f"NO CHANGE {path}")

print("\nRemaining Kaam references:")
os.system('grep -rn "Kaam" --include="*.tsx" --include="*.ts" --include="*.html" src/ db/ index.html || echo "None found"')
