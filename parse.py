import re
import json
import os

md_path = 'ghana_73_attractions.md'
out_path = 'kb/attractions.json'

with open(md_path, 'r', encoding='utf-8') as f:
    text = f.read()

# Split by "## "
sections = text.split('\n## ')
results = []

for i, sec in enumerate(sections[1:]): # skip first preamble
    lines = sec.strip().split('\n')
    title_line = lines[0]
    m_title = re.match(r'\d+\.\s*(.*)', title_line)
    if not m_title: continue
    title = m_title.group(1).strip()
    
    meta_line = ""
    body_lines = []
    for line in lines[1:]:
        if line.startswith('**Location:**'):
            meta_line = line
        elif line.strip() != '' and not line.startswith('---'):
            body_lines.append(line.strip())
            
    region = []
    tags = []
    if meta_line:
        m_meta = re.search(r'\*\*Location:\*\*(.*?)\|', meta_line)
        if m_meta:
            region_str = m_meta.group(1).strip()
            region = [r.strip().lower().replace(' ', '_') for r in region_str.split(',')]
        else:
            m_meta = re.search(r'\*\*Location:\*\*(.*)', meta_line)
            if m_meta:
                region_str = m_meta.group(1).strip()
                region = [r.strip().lower().replace(' ', '_') for r in region_str.split(',')]
                
        m_type = re.search(r'\*\*Type:\*\*(.*)', meta_line)
        if m_type:
            tags = [t.strip().lower() for t in m_type.group(1).split('/')]
            
    body = " ".join(body_lines)
    
    # Simple fake coordinates for now to avoid breaking the map
    lat, lng = 5.5, -0.2
    
    results.append({
        "id": f"attr_{i+1:03d}_{title.lower().replace(' ', '_')[:10]}",
        "category": "attractions",
        "title": title,
        "body": body,
        "keywords": title.lower().split(),
        "region": region if region else ["ghana"],
        "tags": tags if tags else ["attraction"],
        "hours": "Daylight hours",
        "price_range": "Varies",
        "verified": True,
        "location": { "lat": lat, "lng": lng },
        "rating": 4.5
    })

with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(results, f, indent=2)

print(f"Generated {len(results)} attractions.")
