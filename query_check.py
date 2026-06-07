import re

app_content = open('app.js', 'r', encoding='utf-8').read()

qs_calls = re.findall(r"querySelector\('([^']+)'\)", app_content)
qsa_calls = re.findall(r"querySelectorAll\('([^']+)'\)", app_content)

print("querySelector calls:")
for m in set(qs_calls):
    print(f"- {m}")

print("\nquerySelectorAll calls:")
for m in set(qsa_calls):
    print(f"- {m}")
