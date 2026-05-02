import re
import json

with open('transport_raw.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Split by newline followed by any emoji/char then a number and dot.
# Let's just split by looking for "\n[emoji] [number]."
# Or split by \n(?=.*?\s*\d+\.) where the line starts with some non-word chars.
items = re.split(r'\n(?=[^\w\s]+\s*\d+\.)', '\n' + text.strip())

results = []
for i, item in enumerate(items):
    lines = [line.strip() for line in item.strip().split('\n') if line.strip()]
    if not lines: continue
    
    # parse title
    title_match = re.search(r'\d+\.\s*(.*)', lines[0])
    if not title_match: continue
    title = title_match.group(1).strip()
    
    body = " ".join(lines[1:])
    
    results.append({
        "id": f"trans_{i+1:03d}_{title.lower().replace(' ', '_')[:10]}",
        "category": "transport",
        "title": title,
        "body": body,
        "keywords": title.lower().split() + ["transport", "travel", "getting around"],
        "region": ["Ghana"],
        "tags": ["transportation"],
        "hours": "Varies",
        "price_range": "Varies",
        "verified": True,
        "location": { "lat": 5.556, "lng": -0.196 }, # Dummy coords for Accra
        "rating": 4.5
    })

with open('kb/transport.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, indent=2)

print(f"Generated {len(results)} transport items.")
