import os
import re

files_to_fix = [
    "src/app/page.tsx",
    "src/components/Sidebar.tsx",
    "src/components/TopBar.tsx"
]

replacements = [
    ("bg-[#0a0f1e]", "bg-slate-50 dark:bg-[#0a0f1e]"),
    ("bg-[#111827]", "bg-white dark:bg-[#111827]"),
    ("bg-[#1a2332]", "bg-slate-100 dark:bg-[#1a2332]"),
    ("text-white", "text-slate-900 dark:text-white"),
    ("text-[#111827]", "text-slate-900 dark:text-white"),
    ("border-white/5", "border-slate-200 dark:border-white/5"),
    ("border-white/10", "border-slate-200 dark:border-white/10"),
    ("text-gray-400", "text-slate-500 dark:text-gray-400"),
    ("text-gray-300", "text-slate-600 dark:text-gray-300"),
    ("text-gray-500", "text-slate-500 dark:text-gray-500"),
    ("bg-white/5", "bg-black/5 dark:bg-white/5"),
    ("hover:bg-white/5", "hover:bg-slate-100 dark:hover:bg-white/5"),
    ("bg-[#f9fafb]", "bg-slate-100 dark:bg-slate-800"),
    ("bg-white", "bg-white dark:bg-[#0a0f1e]"),
    ("border-[#e5e7eb]", "border-slate-200 dark:border-white/10")
]

for fp in files_to_fix:
    if os.path.exists(fp):
        with open(fp, "r") as f:
            content = f.read()
        for old, new in replacements:
            # We don't want to replace if it's already there
            content = content.replace(new, old) # rollback just in case
            content = content.replace(old, new)
        with open(fp, "w") as f:
            f.write(content)
        print(f"Fixed {fp}")
