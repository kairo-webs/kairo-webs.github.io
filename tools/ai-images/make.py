"""Make pictures on this PC with Z-Image-Turbo. Free, offline after setup.

    tools/.venv/Scripts/python tools/ai-images/make.py tools/ai-images/prompts/shubh.json [name ...]

Pictures go to tools/out/. A picture that already exists is skipped. With names, only those are made.
A job with "from" (the name of a picture made before) starts from that picture: "strength" .3 keeps it, .8 keeps only the layout. "crop" takes a part of it, "gamma" (under 1 is lighter) and "tint" change its light first.
"""
import base64, contextlib, ctypes, io, json, os, socket, subprocess, sys, time, urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
STUDIO = Path(os.environ.get('AI_STUDIO', ROOT.parent / 'ai-studio'))
OUT = ROOT / 'tools' / 'out'
NEED_GB = 8     # one run takes about 4.5 GB; the rest is kept free for other programs


def free_gb():
    class M(ctypes.Structure):
        _fields_ = [('n', ctypes.c_ulong), ('load', ctypes.c_ulong)] + [(k, ctypes.c_ulonglong) for k in ('tp', 'ap', 'tc', 'ac', 'tv', 'av', 'ax')]
    m = M(); m.n = ctypes.sizeof(M); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
    return m.ac / 2**30


@contextlib.contextmanager
def image_server():
    """One server makes every picture: a new process per picture can keep its memory after it ends."""
    if free_gb() < NEED_GB:
        sys.exit(f'Only {free_gb():.1f} GB of memory is free, {NEED_GB} is needed. Close heavy programs or restart the PC and run this again; it carries on from here.')
    port = 8369; OUT.mkdir(parents=True, exist_ok=True)
    with open(OUT / 'server.log', 'w') as log:
        server = subprocess.Popen([str(STUDIO / 'sd/sd-server.exe'), '--listen-port', str(port), '--diffusion-model', 'models/z-q4.gguf', '--vae', 'models/ae.safetensors', '--llm', 'models/qwen.gguf',
                                   '--offload-to-cpu', '--attn-type', 'off,diffusion=flash', '--vae-tiling'], cwd=STUDIO, stdout=log, stderr=log)
    try:
        for _ in range(180):
            if server.poll() is not None: sys.exit(f'The image server stopped. See {OUT / "server.log"}')
            try: socket.create_connection(('127.0.0.1', port), 1).close(); break
            except OSError: time.sleep(1)
        else: sys.exit('The image server did not start in three minutes')
        def ask(kind, body):
            q = urllib.request.Request(f'http://127.0.0.1:{port}/sdapi/v1/{kind}', json.dumps(body).encode(), {'Content-Type': 'application/json'})
            return base64.b64decode(json.load(urllib.request.urlopen(q, timeout=1500))['images'][0].split(',')[-1])
        yield ask
    finally: server.terminate(); server.wait(30)



def start(j, w, h):
    """The picture that "from" names, or the part of it given in "crop" (left, top, right, bottom)."""
    im = Image.open(OUT / f"{j['from']}.png").convert('RGB'); b = io.BytesIO()
    im = im.crop(j.get('crop', (0, 0, *im.size))).resize((w, h), Image.LANCZOS); g = j.get('gamma', 1)
    im = im.point([min(255, round(255 * (v / 255) ** g * k)) for k in j.get('tint', (1, 1, 1)) for v in range(256)]); im.save(b, 'PNG'); return base64.b64encode(b.getvalue()).decode()


def main():
    jobs = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8')); only = set(sys.argv[2:])
    unknown = only - {j['n'] for j in jobs}
    if unknown: sys.exit(f'Not in the prompt file: {", ".join(sorted(unknown))}')
    OUT.mkdir(parents=True, exist_ok=True)
    todo = [j for j in jobs if not (OUT / f"{j['n']}.png").exists() and (not only or j['n'] in only)]
    if not todo: return print('Nothing to make')
    with image_server() as ask:
        for j in todo:
            t, size = time.time(), j.get('size', 896)
            body = {'prompt': j['p'], 'width': j.get('w', size), 'height': j.get('h', size), 'steps': j.get('steps', 8), 'cfg_scale': 1.0, 'seed': j.get('seed', 11), 'batch_size': 1}
            if 'from' in j: body |= {'init_images': [start(j, body['width'], body['height'])], 'denoising_strength': j.get('strength', .6)}
            try: picture = ask('img2img' if 'from' in j else 'txt2img', body)
            except (OSError, KeyError, IndexError) as e: sys.exit(f"{j['n']} failed: {e}. See {OUT / 'server.log'}")
            (OUT / f"{j['n']}.png").write_bytes(picture)
            print(f"{j['n']} made in {time.time() - t:.0f} s", flush=True)



if __name__ == '__main__': main()
