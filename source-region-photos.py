import concurrent.futures, hashlib, html, io, json, re, subprocess
from pathlib import Path
from urllib.parse import quote
from PIL import Image, ImageOps

root = Path('C:/Users/ADMIN/Documents/Qoder/2026-12-16/5dd6e3e2')
files = {
 'tdmnbb': ('Mu Cang Chai Town - Yen Bai - Vietnam.jpg', 'Thị trấn Mù Cang Chải nhìn từ trên cao'),
 'dbsh': ('Tam Coc taken by Harmony Hiro.jpg', 'Cảnh quan Tam Cốc, Ninh Bình'),
 'btb': ('Phongnhakebang6.jpg', 'Vườn quốc gia Phong Nha – Kẻ Bàng'),
 'dhntb': ('Arriving in Nha Trang - Vietnam.jpg', 'Vịnh Nha Trang nhìn từ trên cao'),
 'tn': ('Xuan Huong Lake 11.jpg', 'Hồ Xuân Hương, Đà Lạt'),
 'dnb': ('Vista de Ciudad Ho Chi Minh desde Bitexco Financial Tower, Vietnam, 2013-08-14, DD 04.JPG', 'Sông Sài Gòn nhìn từ tháp Bitexco'),
 'dbscl': ('Một cảnh ở chợ nổi Cái Răng.jpg', 'Chợ nổi Cái Răng, Cần Thơ'),
 'hs': ('西沙中建岛 - panoramio.jpg', 'Đảo Tri Tôn, quần đảo Hoàng Sa'),
 'ts': ('ISS002-E-10021 - View of South China Sea.jpg', 'Cụm rạn san hô quanh đảo Thị Tứ, quần đảo Trường Sa, nhìn từ ISS'),
}

def fetch(url):
    return subprocess.check_output(['curl','-fsSL','--max-time','35',url])

def plain(blob):
    return ' '.join(html.unescape(re.sub('<[^>]+>', ' ', blob)).split())

def process(item):
    key,(name,caption) = item
    slug = name.replace(' ', '_')
    encoded = quote(slug)
    link = 'https://commons.wikimedia.org/wiki/File:' + encoded
    page = html.unescape(fetch(link).decode())
    author = re.search(r'id="fileinfotpl_aut"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>', page, re.S)
    short = re.findall(r'class="licensetpl_short"[^>]*>(.*?)</span>', page, re.S)
    description = re.search(r'<td class="description"[^>]*>(.*?)</td>', page, re.S)
    licenses = [plain(s) for s in short if plain(s).startswith(('CC BY', 'Public domain', 'CC0'))]
    assert licenses and author, (key, short, bool(author))
    license = licenses[0]
    m = re.fullmatch(r'CC (BY(?:-SA)?) ([0-9.]+)',license)
    license_link = f'https://creativecommons.org/licenses/{m[1].lower()}/{m[2]}/' if m else link
    prefix = hashlib.md5(slug.encode()).hexdigest()
    source = f'https://upload.wikimedia.org/wikipedia/commons/{prefix[0]}/{prefix[:2]}/{encoded}'
    try:
        raw = fetch(source)
    except subprocess.CalledProcessError:
        raw = fetch(f'https://thumb.wikimedia.org/wikipedia/commons/thumb/{prefix[0]}/{prefix[:2]}/{encoded}/1280px-{encoded}')
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
    assert img.width >= 1100, (key, img.size)
    img.thumbnail((1660, 1240), Image.Resampling.LANCZOS)
    img.save(root/'assets/images/zones'/f'{key}-documentary.webp', quality=89, method=6)
    print(key, img.size, plain(author[1]), license, plain(description[1])[:350] if description else '', flush=True)
    return key, [caption, plain(author[1]), license, link, license_link, *img.size]

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    jobs = {pool.submit(process,item):item[0] for item in files.items()}
    data = {}
    for job in concurrent.futures.as_completed(jobs):
        try:
            k,v = job.result(); data[k] = v
        except Exception as exc:
            print(jobs[job], str(exc), flush=True)
Path('region-photo-records.json').write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
assert len(data)==len(files)
