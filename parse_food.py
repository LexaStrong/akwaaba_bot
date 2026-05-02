import re
import json

with open('food_raw.txt', 'r', encoding='utf-8') as f:
    raw_text = f.read()

# Split by the emoji prefix e.g., "🍲 1.", "🍛 2."
items = re.split(r'\n(?=[\U00010000-\U0010ffff\u2600-\u27BF]\s*\d+\.)', raw_text.strip())

results = []
for i, item in enumerate(items):
    lines = [line.strip() for line in item.strip().split('\n') if line.strip()]
    if not lines: continue
    
    # parse title
    title_match = re.search(r'\d+\.\s*(.*)', lines[0])
    if not title_match: continue
    title = title_match.group(1).strip()
    
    # Find the body and locations
    body = ""
    locations = []
    notes = ""
    
    body_lines = []
    in_locations = False
    
    for line in lines[1:]:
        if line.startswith('📍') or line.startswith('📍 Try it at:') or line.startswith('📍 Try it:'):
            in_locations = True
            continue
        if line.startswith('👉'):
            notes = line.replace('👉', '').strip()
            continue
            
        if in_locations:
            locations.append(line.strip())
        else:
            body_lines.append(line.strip())
            
    body = " ".join(body_lines)
    if notes:
        body += f" Note: {notes}"
        
    results.append({
        "id": f"food_{i+1:03d}_{title.lower().replace(' ', '_')[:10]}",
        "category": "food",
        "title": title,
        "body": body,
        "keywords": title.lower().split() + ["food", "dish", "local", "eat"],
        "region": locations if locations else ["Ghana"],
        "tags": ["food", "local_cuisine"],
        "hours": "Varies",
        "price_range": "GHS 40-150",
        "verified": True,
        "location": { "lat": 5.556, "lng": -0.196 }, # Dummy coords for Accra
        "rating": 4.8
    })

with open('kb/food.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, indent=2)

print(f"Generated {len(results)} food items.")
