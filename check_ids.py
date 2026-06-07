import re

html_content = open('index.html', 'r', encoding='utf-8').read()
app_content = open('app.js', 'r', encoding='utf-8').read()

# Find all getElementById in app.js
ids_in_js = re.findall(r"getElementById\('([^']+)'\)", app_content)

# Find all id="..." in index.html
ids_in_html = re.findall(r'id="([^"]+)"', html_content)

missing = set(ids_in_js) - set(ids_in_html)

print("IDs in JS but missing in HTML:")
for m in missing:
    print(f"- {m}")
