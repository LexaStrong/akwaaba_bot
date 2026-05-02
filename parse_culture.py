import re
import json

with open('culture_raw.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Split by numbers at start of line
items = re.split(r'\n(?=\d+\.\s)', '\n' + text.strip())

results = []
for i, item in enumerate(items):
    lines = [line.strip() for line in item.strip().split('\n') if line.strip()]
    if not lines: continue
    
    # parse title
    title_match = re.search(r'\d+\.\s*(.*)', lines[0])
    if not title_match: continue
    title = title_match.group(1).strip()
    
    body = "\n".join(lines[1:])
    
    results.append({
        "id": f"culture_{i+1:03d}_{title.lower().replace(' ', '_')[:10]}",
        "category": "culture",
        "title": title,
        "body": body,
        "keywords": title.lower().split() + ["culture", "etiquette", "tradition", "custom"],
        "region": ["Ghana"],
        "tags": ["culture_guide"],
        "hours": "Always",
        "price_range": "Free",
        "verified": True,
        "location": { "lat": 5.556, "lng": -0.196 }, # Dummy coords
        "rating": 5.0
    })

with open('kb/culture.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, indent=2)

print(f"Generated {len(results)} culture items.")
