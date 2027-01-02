"""ミニカーバトルなど先の合成が終わるのを待ち、ASPICE の声を少しずつ別プロセスで作る。
起動: nohup caffeinate -i /opt/homebrew/bin/python3 run_aspice.py >> run.log 2>&1 &   止めても、同じ起動で続きから作る。
"""
import fcntl, os, subprocess, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent; os.chdir(HERE)
sys.dont_write_bytecode = True
import make_voice as mv
CHUNK = 30
QUEUE = ("run_rest.sh", "run_all.sh", "run_hw.sh", "run_pr.sh")  # ミニカーバトルの合成。単元の合間も「動いている」とみなす
say = lambda s: print(time.strftime("%m/%d %H:%M:%S"), s, flush=True)
lock = open(HERE / "run.lock", "w")
try: fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
except OSError: sys.exit("すでに動いています")

def busy():
    ps = subprocess.run(["ps", "-axo", "command="], capture_output=True, text=True).stdout
    return bool(mv.others()) or any(l.split()[:1] in (["/bin/zsh"], ["zsh"]) and len(l.split()) > 1 and l.split()[1].endswith(QUEUE) for l in ps.splitlines())

def wait_idle(sec):
    """だれも合成していない状態が sec 秒続くまで待つ。先に待っている別の合成（30秒ごとに確認）に順番をゆずるため"""
    quiet = 0; told = False
    while quiet < sec:
        if busy():
            quiet = 0
            if not told: say("ほかの合成が動いているので待つ"); told = True
            time.sleep(30)
        else: time.sleep(5); quiet += 5

env = {**os.environ, "HF_HUB_OFFLINE": "1", "PYTHONDONTWRITEBYTECODE": "1"}
say(f"待機を始めた。残り {len(mv.todo())} 件"); first = True; crash = 0
while mv.todo():
    wait_idle(120 if first else 45); first = False
    say(f"合成する。残り {len(mv.todo())} 件")
    n0 = len(list(mv.OUT.glob("*.mp3")))
    p = subprocess.Popen(["/opt/homebrew/bin/uv", "run", "--project", str(mv.J / "Irodori-TTS"), "--no-sync", "python", "make_voice.py", "build", str(CHUNK)],
                         env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace")
    for l in p.stdout:
        if not l.startswith("[timing]") and "warn" not in l.lower(): print(l, end="", flush=True)
    if p.wait(): say(f"途中で落ちた（終了コード {p.returncode}）。続きからやり直す"); time.sleep(30)
    crash = crash + 1 if p.returncode and len(list(mv.OUT.glob("*.mp3"))) == n0 else 0
    if crash >= 8: say("ASPICE停止: 1件もできないまま8回続けて落ちた"); sys.exit(1)
bad = mv.fails()
say(f"ASPICE完了 mp3 {len(list(mv.OUT.glob('*.mp3')))} 件、作れなかった id: {list(bad) or 'なし'}")
