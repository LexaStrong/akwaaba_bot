import re
import json

with open('safety_raw.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Remove category headers
text = re.sub(r'✅.*?\n|❌ DON’Ts.*?\n', '', text)

items = re.split(r'\n(?=(?:\d+\.\s|✔️\s|❌\s))', '\n' + text.strip())

results = []
for i, item in enumerate(items):
    lines = [line.strip() for line in item.strip().split('\n') if line.strip()]
    if not lines: continue
    
    # parse title
    title_match = re.search(r'^(?:\d+\.\s+|✔️\s+|❌\s+)(.*)', lines[0])
    if not title_match: continue
    title = title_match.group(1).strip()
    
    body = "\n".join(lines[1:])
    
    # Determine type for tags
    item_type = "safety_tip"
    if lines[0].startswith('✔️'):
        item_type = "do_tip"
    elif lines[0].startswith('❌'):
        item_type = "dont_tip"

    results.append({
        "id": f"safe_{i+1:03d}_{title.lower().replace(' ', '_')[:10]}",
        "category": "safety",
        "title": title,
        "body": body,
        "keywords": title.lower().split() + ["safety", "security", "dos and donts", "advice"],
        "region": ["Ghana"],
        "tags": [item_type],
        "hours": "Always",
        "price_range": "Free",
        "verified": True,
        "location": { "lat": 5.556, "lng": -0.196 }, # Dummy coords
        "rating": 5.0
    })

with open('kb/safety.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, indent=2)

print(f"Generated {len(results)} safety items.")
