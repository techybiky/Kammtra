import re
import os

# Fix split Kaam/Connect patterns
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
    # Replace Kaam<span class="...">Connect</span> with Nirikshya
    content = re.sub(r'Kaam<span class="[^"]*">Connect</span>', 'Nirikshya', content)
    if content != original:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(content)
        print(f"FIXED {path}")
    else:
        print(f"OK {path}")

# Also fix HomeView accent colors to blue
hv_path = "src/views/HomeView.tsx"
with open(hv_path, "r", encoding="utf-8") as fh:
    hv = fh.read()
hv = hv.replace('text-[#ff7a3d]', 'text-[#4A90E2]')
hv = hv.replace('text-[#f04e23]', 'text-[#4A90E2]')
hv = hv.replace('bg-[#f04e23]', 'bg-[#4A90E2]')
with open(hv_path, "w", encoding="utf-8") as fh:
    fh.write(hv)
print("FIXED HomeView colors")

# Verify no Kaam references remain
print("\nRemaining Kaam references:")
os.system('cd .. && grep -rn "Kaam" --include="*.tsx" --include="*.ts" --include="*.html" app/src/ app/db/ app/index.html || echo "None found"')
