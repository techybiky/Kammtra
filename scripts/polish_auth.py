import re

# AuthShell.tsx
with open("src/components/AuthShell.tsx", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    'className="bg-white/[0.08] border border-white/10 rounded-2xl px-4 py-3">',
    'className="bg-white/[0.08] border border-white/10 rounded-2xl px-4 py-3 hover:bg-white/[0.14] hover:scale-[1.03] transition-all duration-300">'
)
content = content.replace(
    'className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center active:scale-95 transition-transform"',
    'className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center active:scale-90 hover:bg-white/20 hover:scale-105 transition-all duration-200"'
)
with open("src/components/AuthShell.tsx", "w", encoding="utf-8") as f:
    f.write(content)
print("AuthShell updated")

# Login.tsx
with open("src/pages/Login.tsx", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    'className="flex items-center gap-3 bg-white/10 border border-white/20 rounded-2xl px-4 py-3 backdrop-blur-sm"',
    'className="flex items-center gap-3 bg-white/10 border border-white/20 rounded-2xl px-4 py-3 backdrop-blur-sm hover:bg-white/15 transition-colors duration-200"'
)
# Add whileHover to motion.div for perks
content = content.replace(
    'transition={{ delay: 0.15 + i * 0.08, duration: 0.4 }}',
    'transition={{ delay: 0.15 + i * 0.08, duration: 0.4 }}\n              whileHover={{ scale: 1.02, x: 4 }}'
)
# Wrap Continue as Guest in motion.div
content = content.replace(
    '<Link\n          to="/app"',
    '<motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>\n        <Link\n          to="/app"'
)
content = content.replace(
    'Continue as Guest\n        </Link>',
    'Continue as Guest\n        </Link>\n      </motion.div>'
)
content = content.replace(
    'active:scale-[0.98] transition-transform flex items-center justify-center gap-2.5"',
    'flex items-center justify-center gap-2.5 hover:shadow-2xl transition-shadow duration-300"'
)
with open("src/pages/Login.tsx", "w", encoding="utf-8") as f:
    f.write(content)
print("Login updated")

# Signup.tsx
with open("src/pages/Signup.tsx", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    'onClick={() => setIntent(it.id)}\n              className={`relative rounded-2xl border-2 p-4 text-left transition-all active:scale-[0.97] ${',
    'onClick={() => setIntent(it.id)}\n              whileHover={{ scale: 1.03 }}\n              whileTap={{ scale: 0.97 }}\n              className={`relative rounded-2xl border-2 p-4 text-left transition-colors duration-200 ${'
)
content = content.replace(
    '<Link\n          to="/app"',
    '<motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>\n        <Link\n          to="/app"'
)
content = content.replace(
    'Continue as Guest\n        </Link>',
    'Continue as Guest\n        </Link>\n      </motion.div>'
)
content = content.replace(
    'active:scale-[0.98] transition-transform flex items-center justify-center gap-2.5"',
    'flex items-center justify-center gap-2.5 hover:shadow-2xl transition-shadow duration-300"'
)
with open("src/pages/Signup.tsx", "w", encoding="utf-8") as f:
    f.write(content)
print("Signup updated")
