import re
import json

with open('hotels_raw.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Remove headers like 🌊 COASTAL & BEACH RESORTS...
text = re.sub(r'(🌊|🌄).*?\n', '', text)

items = re.split(r'\n(?=\d+\.\s)', '\n' + text.strip())
results = []

for i, item in enumerate(items):
    lines = [line.strip() for line in item.strip().split('\n') if line.strip()]
    if not lines: continue
    
    title_match = re.match(r'\d+\.\s*(.*)', lines[0])
    if not title_match: continue
    title_raw = title_match.group(1).strip()
    
    # Check if there's an embedded location like (Elmina)
    region = "Accra" # default
    title = title_raw
    loc_m = re.search(r'\((.*?)\)', title_raw)
    if loc_m:
        region = loc_m.group(1)
        title = title_raw.replace(f"({region})", "").strip()

    rating = 4.5
    phone = ""
    body = ""
    
    # Check line 1 for rating if it's a number
    idx = 1
    if idx < len(lines) and re.match(r'^\d\.\d$', lines[idx]):
        rating = float(lines[idx])
        idx += 1
        
    while idx < len(lines):
        line = lines[idx]
        if line == '•' or line in ['Hotel', 'Apartment complex', 'Directions', 'Website']:
            pass
        elif re.match(r'^\d{3}\s\d{3}\s\d{4}$', line) or re.match(r'^0\d{2}\s\d{3}\s\d{4}$', line):
            phone = line
        else:
            # Body starts
            break
        idx += 1
        
    body = " ".join(lines[idx:])
    
    results.append({
        "id": f"hotel_{i+1:03d}_{title.lower().replace(' ', '_')[:10]}",
        "category": "hotel",
        "title": title,
        "body": body,
        "keywords": title.lower().split() + ["hotel", "stay", "accommodation"],
        "region": [region.lower().replace(' ', '_')],
        "tags": ["hotel", "accommodation"],
        "hours": "24 hours",
        "price_range": "Premium",
        "phone": phone,
        "verified": True,
        "location": { "lat": 5.556, "lng": -0.196 },
        "rating": rating
    })

with open('kb/hotels.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, indent=2)

print(f"Generated {len(results)} hotels.")
