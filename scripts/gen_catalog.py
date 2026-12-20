import sys, os, json, re, random
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from catalog_data import CATS, P
SRC = sys.argv[1]; PROJ = sys.argv[2]
OUT_IMG = os.path.join(PROJ, 'public/img'); os.makedirs(OUT_IMG + '/p', exist_ok=True); os.makedirs(OUT_IMG + '/c', exist_ok=True)
random.seed(42)
def src(code):
    for v in (code, code + '-fe0f'):
        f = os.path.join(SRC, v + '.webp')
        if os.path.exists(f): return Image.open(f).convert('RGBA')
    raise SystemExit('missing ' + code)
def shadowed(im, size, scale=0.74, rot=0, mirror=False, zoom=1.0):
    S = size
    e = im
    if mirror: e = e.transpose(Image.FLIP_LEFT_RIGHT)
    t = int(S * scale * zoom)
    e = e.resize((t, t), Image.LANCZOS)
    if rot: e = e.rotate(rot, resample=Image.BICUBIC, expand=True)
    canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    # soft contact shadow
    sh = Image.new('RGBA', e.size, (0, 0, 0, 0))
    a = e.split()[3].point(lambda v: int(v * 0.22))
    sh.putalpha(a)
    sh = sh.resize((e.size[0], max(1, e.size[1] // 5)))
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    ox = (S - e.size[0]) // 2; oy = (S - e.size[1]) // 2
    canvas.alpha_composite(sh, (ox, min(S - sh.size[1], oy + e.size[1] - int(sh.size[1] * 0.95) - int(S * 0.02))))
    if zoom > 1:
        canvas.alpha_composite(e, (ox, oy))
        return canvas
    canvas.alpha_composite(e, (ox, oy - int(S * 0.02)))
    return canvas
def slugify(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
DESC = {
 "fruits-vegetables": ("Handpicked at peak freshness and quality-checked before packing.", ["Sourced directly from farms","Washed and sorted","Best consumed within 3-4 days","Store in a cool, dry place"]),
 "dairy-bread-eggs": ("Delivered chilled to keep it fresh, from trusted dairies and bakeries.", ["Hygienically packed","Cold-chain delivery","Rich in protein and calcium","Check pack for best-before date"]),
 "rice-atta-dal": ("Carefully cleaned and sorted staples for everyday Indian cooking.", ["Machine cleaned, stone-free","No added preservatives","Rich source of energy","Store in an airtight container"]),
 "cooking-oil-ghee": ("Pure and wholesome cooking medium for healthy, tasty meals.", ["Lab tested for purity","Rich aroma and taste","Ideal for daily cooking","Store away from direct sunlight"]),
 "snacks-munchies": ("Crunchy, tasty snacks for tea-time, parties and late-night cravings.", ["Great for sharing","Freshly packed","Perfect with tea or coffee","Reseal after opening"]),
 "beverages": ("Refreshing beverages to start your morning or recharge your evening.", ["Rich aroma","Carefully blended","Easy to prepare","Store in a cool, dry place"]),
 "cold-drinks-juices": ("Best served chilled. A refreshing sip for any time of day.", ["Serve chilled","Refreshing taste","Great for parties","Refrigerate after opening"]),
 "bakery-cakes": ("Freshly baked by our partner bakeries with quality ingredients.", ["Baked fresh daily","Soft and delicious","Perfect for celebrations","Best consumed within 2 days"]),
 "personal-care": ("Everyday personal care products that are gentle and effective.", ["Dermatologically tested","Suitable for daily use","Pleasant fragrance","For external use only"]),
 "beauty-cosmetics": ("Premium beauty essentials for your everyday glam.", ["Long lasting","Cruelty free","Skin friendly formula","Patch test before first use"]),
 "baby-care": ("Gentle and safe products made for your little one's delicate needs.", ["Paediatrician recommended","Gentle on skin","Free from harsh chemicals","Keep out of reach of children"]),
 "household-essentials": ("Smart household essentials to keep your home running smoothly.", ["Durable quality","Value pack","Everyday essential","Easy to use"]),
 "cleaning-supplies": ("Powerful cleaning that keeps every corner of your home sparkling.", ["Removes tough stains","Kills 99.9% germs*","Pleasant fragrance","Keep away from children"]),
 "home-kitchen": ("Thoughtfully designed kitchen and home products built to last.", ["Premium build quality","Easy to clean","Long lasting","1 year brand warranty*"]),
 "electronics-accessories": ("Reliable gadgets and accessories for work, travel and play.", ["Brand warranty included","Tested for safety","Sleek design","7-day replacement*"]),
 "stationery-books": ("Quality stationery for school, office and creative minds.", ["Smooth writing","Durable material","Student friendly","Value pack"]),
 "pet-supplies": ("Nutritious food and care products your pets will love.", ["Vet recommended","Complete nutrition","Tasty and healthy","Store in a cool, dry place"]),
 "frozen-foods": ("Ready-to-cook frozen foods. Delivered frozen, cooked in minutes.", ["Ready in minutes","Frozen at peak freshness","No preservatives","Keep frozen at -18°C"]),
 "meat-seafood": ("Fresh, antibiotic-residue-free cuts, cleaned and hygienically packed.", ["Cleaned and cut","Chilled delivery","Hygienically packed","Cook within 24 hours"]),
 "organic-products": ("Certified organic products grown without chemical pesticides.", ["Certified organic","No chemical pesticides","Farm to home","Sustainably sourced"]),
 "health-wellness": ("Wellness essentials to support a healthy, active lifestyle.", ["Quality assured","Trusted ingredients","Supports daily wellness","Consult a doctor if unsure"]),
 "dry-fruits": ("Premium-grade nuts and dry fruits, rich in nutrients and taste.", ["Premium grade","Rich in nutrients","Perfect for gifting","Store in an airtight jar"]),
 "spices-masalas": ("Authentic spices and masalas ground for rich colour and aroma.", ["Rich aroma","No artificial colour","Authentic taste","Store in an airtight container"]),
 "instant-food": ("Delicious meals in minutes when you are short on time.", ["Ready in minutes","Tasty and filling","Easy to cook","Store in a cool, dry place"]),
}
GST = {"fruits-vegetables":0,"dairy-bread-eggs":5,"rice-atta-dal":5,"cooking-oil-ghee":5,"snacks-munchies":12,"beverages":5,"cold-drinks-juices":12,"bakery-cakes":18,"personal-care":18,"beauty-cosmetics":18,"baby-care":12,"household-essentials":18,"cleaning-supplies":18,"home-kitchen":12,"electronics-accessories":18,"stationery-books":12,"pet-supplies":18,"frozen-foods":12,"meat-seafood":0,"organic-products":5,"health-wellness":12,"dry-fruits":5,"spices-masalas":5,"instant-food":12}
cats, prods, brands = [], [], {}
for i, (slug, name, emo, bg, accent, tagline) in enumerate(CATS):
    shadowed(src(emo), 320, scale=0.8).save(f'{OUT_IMG}/c/{slug}.webp', 'WEBP', quality=88)
    cats.append(dict(id=f'c{i+1:02d}', slug=slug, name=name, image=f'/img/c/{slug}.webp', bg=bg, accent=accent, tagline=tagline, sort=i+1, active=True))
n = 0; used = set()
for slug, name, emo, bg, accent, tagline in CATS:
    for (pname, brand, pem, vs, tags) in P[slug]:
        n += 1
        ps = slugify(pname)
        if ps in used: ps = slugify(pname + '-' + brand)
        used.add(ps)
        im = src(pem)
        shadowed(im, 480).save(f'{OUT_IMG}/p/{ps}-1.webp', 'WEBP', quality=86)
        shadowed(im, 480, rot=-14, mirror=True, scale=0.66).save(f'{OUT_IMG}/p/{ps}-2.webp', 'WEBP', quality=86)
        shadowed(im, 480, zoom=1.45).save(f'{OUT_IMG}/p/{ps}-3.webp', 'WEBP', quality=86)
        variants = []
        for j, v in enumerate(vs.split('|')):
            lab, mrp, price = v.split(':')
            stock = random.choice([0, 4, 7] if random.random() < 0.06 else [18, 25, 32, 40, 55, 64, 80, 120])
            variants.append(dict(id=f'p{n:03d}v{j+1}', label=lab, mrp=int(mrp), price=int(price), stock=stock, sku=f'HD{n:03d}{j+1}'))
        d, hl = DESC[slug]
        tagmap = dict(b='bestseller', t='trending', n='new', f='flash', o='organic', d='daily')
        tg = [tagmap[c] for c in tags]
        if slug == 'organic-products' and 'organic' not in tg: tg.append('organic')
        prods.append(dict(
            id=f'p{n:03d}', slug=ps, name=pname, brand=brand, categoryId=next(c['id'] for c in cats if c['slug'] == slug),
            description=f"{pname} by {brand}. {d}", highlights=hl,
            images=[f'/img/p/{ps}-{k}.webp' for k in (1, 2, 3)], variants=variants, tags=tg,
            rating=round(random.uniform(3.9, 4.9), 1), ratingCount=random.randint(42, 4800), gst=GST[slug],
            popularity=random.randint(100, 9999) + (4000 if 'b' in tags else 0) + (2000 if 't' in tags else 0),
            createdAt=f"2026-{random.randint(6,12):02d}-{random.randint(1,18):02d}T10:00:00.000Z", featured='b' in tags and random.random() < 0.5, active=True))
        brands.setdefault(brand, {'name': brand, 'slug': slugify(brand), 'image': f'/img/p/{ps}-1.webp', 'count': 0})['count'] += 1
os.makedirs(os.path.join(PROJ, 'src/data'), exist_ok=True)
json.dump(dict(categories=cats, products=prods, brands=sorted(brands.values(), key=lambda b: -b['count'])), open(os.path.join(PROJ, 'src/data/catalog.json'), 'w'), indent=0)
# brand + ui icons
for code, nm in [('1f6d2','cart'),('1f69a','truck'),('1f6f5','scooter'),('1f381','gift'),('1f525','fire'),('26a1','bolt'),('1f3f7','tag'),('1f4e6','box'),('1f9fa','basket'),('1f389','party'),('1f4b3','card'),('1f4b8','cash'),('1f31f','star'),('1f340','clover'),('1f3ea','store'),('1f4cd','pin'),('1f552','clock'),('1f514','bell')]:
    shadowed(src(code), 320, scale=0.8).save(f'{OUT_IMG}/ui-{nm}.webp', 'WEBP', quality=88)
print(len(cats), len(prods), len(brands))
