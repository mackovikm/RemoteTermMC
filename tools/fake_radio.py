#!/usr/bin/env python3
"""Simulátor MeshCore Companion rádia na pseudoterminálu (jen Linux). Slouží k testu bez hardwaru."""
import hashlib, hmac, os, struct, sys, time, tty

try:
    from Crypto.Cipher import AES          # pip install pycryptodome
except ImportError:
    sys.exit("Chybí pycryptodome: pip install pycryptodome")

master, slave = os.openpty()
tty.setraw(slave)
link = sys.argv[1] if len(sys.argv) > 1 else "/tmp/ttyMeshFake"
if os.path.islink(link):
    os.unlink(link)
os.symlink(os.ttyname(slave), link)
print("port:", link, flush=True)

PUBLIC = bytes.fromhex("8b3387e9c5cdea6ac9e5edbaa115cd72")
SELF_KEY = bytes(range(32))
ALICE = hashlib.sha256(b"alice").digest()
channels = {0: ("Public", PUBLIC)}
contacts = {}
queue = []
counter = 0

def contact_frame(key, name, ctype=1, plen=255, path=b""):
    return (bytes([3]) + key + bytes([ctype, 0, plen]) + path.ljust(64, b"\0") + name.encode().ljust(32, b"\0")
            + struct.pack("<IiiI", int(time.time()) - 60, 50_087_000, 14_421_000, int(time.time())))

contacts[ALICE] = contact_frame(ALICE, "Alice")
REPEATER = hashlib.sha256(b"repeater").digest()
contacts[REPEATER] = contact_frame(REPEATER, "Kopec", ctype=2)
ROOM = hashlib.sha256(b"room").digest()
contacts[ROOM] = contact_frame(ROOM, "Klubovna", ctype=3)
PASSWORD = "heslo"
scopes = []      # historie nastaveného regionu (pro kontrolu)

def push_later(frame, delay=0.3):
    schedule(delay, lambda: send(frame))

def sent_reply(tag, timeout=2000):
    send(bytes([6, 0]) + tag + struct.pack("<I", timeout))

def new_tag():
    global counter
    counter += 1
    return struct.pack("<I", 1000 + counter)

def binary_answer(kind, data):
    if kind == 1:    # stav repeateru
        return struct.pack("<HHhhIIIIIIIIHhHHII", 4050, 1, -112, -87, 1200, 800, 340, 86400,
                           500, 300, 900, 250, 0, 22, 4, 11, 900, 2)
    if kind == 3:    # telemetrie: napětí a teplota
        return bytes([1, 116]) + struct.pack(">h", 405) + bytes([1, 103]) + struct.pack(">h", -35)
    if kind == 5:    # ACL
        return SELF_KEY[:6] + bytes([3]) + bytes(7)
    if kind == 6:    # sousedé po dvou na stránku
        all_ = [(ALICE[:4], 30, 40), (hashlib.sha256(b"x").digest()[:4], 600, -12), (SELF_KEY[:4], 5, 28)]
        offset = struct.unpack_from("<H", data, 2)[0]
        page = all_[offset:offset + 2]
        return struct.pack("<hh", len(all_), len(page)) + b"".join(k + struct.pack("<ib", a, v) for k, a, v in page)
    if kind == 7:
        return b"v1.19.0\nKopec\nMarek, Praha"
    return b""

CLI = {"get name": "Kopec", "get lat": "50.1", "get lon": "14.5", "clock": "12:00 - 28/12/2026 UTC", "ver": "v1.19.0",
       "get radio": "869.432,62.5,7,5", "get tx": "22", "get af": "1.0", "get dutycycle": "??: dutycycle", "get repeat": "on",
       "get flood.max": "64", "get advert.interval": "240", "get flood.advert.interval": "12",
       "get guest.password": "host", "region": "* F\n cz^ F\n  praha\n"}

def send(frame):
    # před rámec občas přidáme "ladicí výpis", klient ho musí přeskočit
    os.write(master, b"dbg\r\n" + b">" + struct.pack("<H", len(frame)) + frame)

def group_packet(key, text, ts, hops=b"\xaa"):
    plain = struct.pack("<IB", ts, 0) + text.encode() + b"\0"
    plain += b"\0" * (-len(plain) % 16)
    cipher = AES.new(key, AES.MODE_ECB).encrypt(plain)
    mac = hmac.new(key + bytes(16), cipher, hashlib.sha256).digest()[:2]
    return bytes([0x15, len(hops)]) + hops + hashlib.sha256(key).digest()[:1] + mac + cipher

def scoped_packet(region, key, text, ts):
    packet = group_packet(key, text, ts)
    payload = packet[2 + packet[1]:]
    scope = hashlib.sha256(("#" + region).encode()).digest()[:16]
    code = int.from_bytes(hmac.new(scope, bytes([5]) + payload, hashlib.sha256).digest()[:2], "little")
    code = 1 if code == 0 else 0xFFFE if code == 0xFFFF else code
    return bytes([0x14]) + struct.pack("<HH", code, 0) + packet[1:]

def direct_advert(key, name, ctype):
    # advert bez přeposlání (0 skoků); podpis aplikace neověřuje
    return bytes([0x12, 0]) + key + struct.pack("<I", int(time.time())) + bytes(64) + bytes([0x80 | ctype]) + name.encode()

def log_data(packet):
    send(bytes([0x88, 24, (-70) & 0xFF]) + packet)

def handle(cmd):
    global counter
    code = cmd[0]
    if code == 1:    # APP_START
        send(bytes([5, 1, 22, 22]) + SELF_KEY + struct.pack("<ii", 50_000_000, 14_000_000)
             + bytes([0, 1, 0, 0]) + struct.pack("<II", 869_525, 250_000) + bytes([11, 5]) + b"SimRadio")
    elif code == 22:  # DEVICE_QUERY
        send(bytes([13, 14, 50, 8]) + struct.pack("<I", 0) + b"sim".ljust(12, b"\0") + b"Simulator".ljust(40, b"\0")
             + b"v1.14".ljust(20, b"\0") + bytes([0, 0]))
    elif code == 4:
        send(bytes([2]) + struct.pack("<I", len(contacts)))
        for frame in contacts.values():
            send(frame)
        send(bytes([4]) + struct.pack("<I", int(time.time())))
        # po synchronizaci přijde provoz z "éteru"
        schedule(1.0, lambda: log_data(group_packet(PUBLIC, "Bob: ahoj z éteru @[SimRadio]", int(time.time()))))
        schedule(1.2, lambda: log_data(group_packet(PUBLIC, "Kufstein: pozdrav přes tři repeatery", int(time.time()), bytes([0xAA, 0xBB, 0xCC]))))
        schedule(1.5, incoming_dm)
        schedule(1.7, lambda: log_data(direct_advert(ALICE, "Alice", 1)))
        schedule(2.0, lambda: log_data(scoped_packet("cz", PUBLIC, "Eva: zpráva s regionem", int(time.time()))))
    elif code == 31:
        name, key = channels.get(cmd[1], ("", bytes(16)))
        send(bytes([18, cmd[1]]) + name.encode().ljust(32, b"\0") + key)
    elif code == 32:
        channels[cmd[1]] = (cmd[2:34].rstrip(b"\0").decode(), cmd[34:50])
        send(b"\0")
    elif code == 10:
        send(queue.pop(0) if queue else bytes([10]))
    elif code == 30:
        send(contacts.get(cmd[1:33], bytes([1, 2])))
    elif code == 9:
        contacts[cmd[1:33]] = bytes([3]) + cmd[1:] + struct.pack("<I", int(time.time()))
        send(b"\0")
    elif code == 15:
        send(b"\0" if contacts.pop(cmd[1:33], None) else bytes([1, 2]))
    elif code == 26:  # přihlášení
        key, password = cmd[1:33], cmd[33:].decode()
        sent_reply(key[:4])
        push_later(bytes([0x85, 1]) + key[:6] if password == PASSWORD else bytes([0x86, 0]) + key[:6])
        if key == ROOM and password == PASSWORD:   # room po přihlášení pošle příspěvky podepsané autorem
            schedule(0.8, lambda: room_post(ALICE[:4], "Vítejte v klubovně"))
            schedule(1.0, lambda: room_post(bytes.fromhex("deadbeef"), "Příspěvek od neznámého"))
    elif code == 50:  # binární dotaz
        tag = new_tag()
        sent_reply(tag)
        answer = binary_answer(cmd[33], cmd[34:])
        if cmd[33] == 1 and cmd[1:33] == ROOM:   # room server: počet příspěvků a jejich rozeslání
            answer = answer[:48] + struct.pack("<HH", 12, 34)
        push_later(bytes([0x8C, 0]) + tag + answer)
    elif code == 57:  # anonymní dotaz na regiony
        tag = new_tag()
        sent_reply(tag)
        push_later(bytes([0x8C, 0]) + tag + struct.pack("<I", int(time.time())) + b"*,cz,praha")
    elif code == 36:  # trace
        tag, flags, path = cmd[1:5], cmd[9], cmd[10:]
        width = 1 << (flags & 3)
        count = len(path) // width
        sent_reply(tag)
        push_later(bytes([0x89, 0, len(path), flags]) + tag + bytes(4) + path + bytes([32] * count) + bytes([20]))
    elif code == 52:  # hledání cesty
        key = cmd[2:34]
        sent_reply(new_tag())
        push_later(bytes([0x8D, 0]) + key[:6] + bytes([2, 0xaa, 0xbb]) + bytes([1, 0xbb]))
    elif code == 55:  # hledání uzlů
        send(b"\0")
        tag = cmd[3:7]
        unknown = hashlib.sha256(b"novy").digest()
        for delay, key in ((0.3, REPEATER), (0.5, unknown), (0.7, REPEATER)):
            push_later(bytes([0x8E, 36, (-60) & 0xFF, 0, 0x92, 24]) + tag + key, delay)
    elif code == 54:  # region pro flood
        scopes.append(cmd[1:].hex())
        print("scope", cmd[1:].hex(), flush=True)
        send(b"\0")
    elif code == 2 and cmd[1] == 1:   # CLI příkaz repeateru
        command = cmd[13:].decode()
        sent_reply(new_tag())
        reply = CLI.get(command, "OK")
        def answer(prefix=cmd[7:13], reply=reply):
            queue.append(bytes([16, 20, 0, 0]) + prefix + bytes([255, 1]) + struct.pack("<I", int(time.time()))
                         + ("> " + reply if command != "region" else reply).encode())
            send(bytes([0x83]))
        schedule(0.2, answer)
    elif code == 2:   # DM: potvrdit odeslání, po chvíli ACK
        counter += 1
        ack = struct.pack("<I", counter)
        send(bytes([6, 0]) + ack + struct.pack("<I", 3000))
        schedule(0.7, lambda: send(bytes([0x82]) + ack + struct.pack("<I", 500)))
    elif code == 3:   # zpráva do kanálu: OK a po chvíli ozvěna od repeateru
        ts = struct.unpack_from("<I", cmd, 3)[0]
        _, key = channels[cmd[2]]
        send(b"\0")
        packet = group_packet(key, "SimRadio: " + cmd[7:].decode(), ts)
        schedule(0.5, lambda: log_data(packet))
    elif code == 56:
        kind = cmd[1]
        if kind == 0:
            send(struct.pack("<BBHIHB", 24, 0, 4100, 1234, 0, 0))
        elif kind == 1:
            send(struct.pack("<BBhbbII", 24, 1, -110, -80, 30, 5, 9))
        else:
            send(struct.pack("<BB6I", 24, 2, 10, 5, 3, 2, 7, 3))
    elif code == 19:
        pass
    else:
        send(b"\0")

def room_post(author, text):
    queue.append(bytes([16, 20, 0, 0]) + ROOM[:6] + bytes([255, 2]) + struct.pack("<I", int(time.time()))
                 + author + text.encode())
    send(bytes([0x83]))

def incoming_dm():
    text = "Ahoj, tady Alice".encode()
    queue.append(bytes([16, 20, 0, 0]) + ALICE[:6] + bytes([255, 0]) + struct.pack("<I", int(time.time())) + text)
    send(bytes([0x83]))

timers = []

def schedule(delay, action):
    timers.append((time.time() + delay, action))

import select
buffer = b""
while True:
    if select.select([master], [], [], 0.05)[0]:
        try:
            buffer += os.read(master, 1024)
        except OSError:
            time.sleep(0.1)
    while len(buffer) >= 3:
        if buffer[0] != ord("<"):
            buffer = buffer[1:]
            continue
        size = struct.unpack_from("<H", buffer, 1)[0]
        if len(buffer) < 3 + size:
            break
        handle(buffer[3:3 + size])
        buffer = buffer[3 + size:]
    for item in [t for t in timers if t[0] <= time.time()]:
        timers.remove(item)
        item[1]()
