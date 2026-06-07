lines = open('app.js', 'r', encoding='utf-8').readlines()
for i, line in enumerate(lines):
    if 'qrTechSpec' in line:
        print(f"Line {i+1}: {line.strip()}")
