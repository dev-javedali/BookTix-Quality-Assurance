"""BookTix browser acceptance/regression suite. Only local disposable fixtures."""
import base64
import csv
import hashlib
import hmac
import html
import json
import os
import re
import struct
import subprocess
import time
from pathlib import Path
from urllib.parse import urlparse

from selenium import webdriver
from selenium.common.exceptions import TimeoutException, StaleElementReferenceException
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import Select, WebDriverWait

BASE = os.getenv("BOOKTIX_UI_BASE", "http://127.0.0.1:5173").rstrip("/")
OUT = Path(os.getenv("SELENIUM_EVIDENCE", "selenium-evidence"))
if (urlparse(BASE).hostname not in {"127.0.0.1", "localhost"} or
        os.getenv("BOOKTIX_QA_DISPOSABLE") != "true" or os.getenv("POSTGRES_DB") != "booktix_api_qa" or
        os.getenv("POSTGRES_HOST") not in {"localhost", "127.0.0.1"}):
    raise SystemExit("Refusing non-disposable or remote target")
OUT.mkdir(parents=True, exist_ok=True)
(OUT / "screenshots").mkdir(exist_ok=True)
(OUT / "downloads").mkdir(exist_ok=True)
EMAIL = "qa-selenium-user@booktix.test"
PASSWORD = "Selenium-only-QA-2026!"
NEW_PASSWORD = "Selenium-new-QA-2026!"
TITLE = "QA Regression Film"
ADMIN = "qa-super@booktix.test"
STAFF = "qa-staff@booktix.test"
RESULTS = []
BROWSERS = []
META = {}
WAIT = 10

def sql(query):
    env = dict(os.environ, PGPASSWORD=os.environ["POSTGRES_PASSWORD"])
    return subprocess.check_output(["psql", "-XqAt", "-v", "ON_ERROR_STOP=1", "-h",
        os.environ["POSTGRES_HOST"], "-U", os.environ["POSTGRES_USER"], "-d",
        os.environ["POSTGRES_DB"], "-c", query], env=env, text=True).strip()

def browser(width=1440, height=1000):
    opt = webdriver.ChromeOptions()
    for arg in ("--headless=new", "--no-sandbox", "--disable-dev-shm-usage",
                f"--window-size={width},{height}", "--disable-popup-blocking"):
        opt.add_argument(arg)
    opt.add_experimental_option("prefs", {"download.default_directory": str((OUT / "downloads").resolve()),
        "download.prompt_for_download": False, "plugins.always_open_pdf_externally": True})
    d = webdriver.Chrome(options=opt)
    d.set_page_load_timeout(30)
    BROWSERS.append(d)
    META.update(browser=d.capabilities.get("browserVersion"), driver=d.capabilities.get("chrome", {}).get("chromedriverVersion", "").split(" ")[0])
    return d

def wait(d, fn, desc="condition", seconds=WAIT):
    try:
        return WebDriverWait(d, seconds, ignored_exceptions=(StaleElementReferenceException,)).until(fn)
    except TimeoutException as exc:
        raise AssertionError(f"Timed out waiting for {desc}") from exc

def located(d, selector, root=None, by=By.CSS_SELECTOR, enabled=False):
    def check(_):
        for e in (root or d).find_elements(by, selector):
            if e.is_displayed() and (not enabled or e.is_enabled()):
                return e
        return False
    return wait(d, check, selector)

def go(d, path):
    url = BASE + path
    # Hash-only navigations can retain expanded details and selected seats.
    same_document = d.current_url.split("#", 1)[0] == url.split("#", 1)[0]
    d.get(url)
    if same_document:
        d.refresh()
    located(d, "main")

def click(d, selector, root=None, by=By.CSS_SELECTOR):
    e = located(d, selector, root, by, enabled=True)
    d.execute_script("arguments[0].scrollIntoView({block:'center',inline:'nearest'})", e)
    e.click()
    return e

def btn(d, name, root=None, partial=False):
    # Titles are fixed suite strings, not untrusted input.
    pred = f"contains(normalize-space(.), '{name}')" if partial else f"normalize-space(.)='{name}'"
    return click(d, f".//button[{pred}]", root, By.XPATH)

def summary(d, name, root=None, partial=False):
    pred = f"contains(normalize-space(.), '{name}')" if partial else f"normalize-space(.)='{name}'"
    return click(d, f".//summary[{pred}]", root, By.XPATH)

def fill(d, selector, value, root=None):
    e = located(d, selector, root, enabled=True)
    e.send_keys(Keys.CONTROL + "a")
    e.send_keys(Keys.BACKSPACE)
    if value:
        e.send_keys(value)
    return e

def choose(d, selector, value, root=None):
    Select(located(d, selector, root, enabled=True)).select_by_value(value)

def contains(d, value, selector="body", root=None):
    return wait(d, lambda _: value.lower() in ((root or d).find_element(By.CSS_SELECTOR, selector).text.lower() if root is None else root.text.lower()), value)

def expect(condition, message):
    if not condition:
        raise AssertionError(message)

def auth_submit(d):
    click(d, ".auth-card form button[type='submit']")

def login(d, email=EMAIL, password=PASSWORD, staff=False):
    go(d, "/staff/access" if staff else "/login")
    fill(d, "#loginEmail", email)
    fill(d, "#loginPassword", password)
    auth_submit(d)

def register(d, email=EMAIL, password=PASSWORD):
    go(d, "/register")
    fill(d, "#fullName", "Selenium QA Customer")
    fill(d, "#registerEmail", email)
    fill(d, "#phone", "03000000000")
    fill(d, "#registerPassword", password)

def customer(d):
    located(d, "[aria-label='Customer account']")

def catalogue(d):
    go(d, "/#catalogue")
    located(d, ".catalogue")
    located(d, "#movieSearch")

def navigate(d, name):
    click(d, f"//nav//a[normalize-space(.)='{name}']", by=By.XPATH)

def movie_search(d, query):
    fill(d, "#movieSearch", query)
    btn(d, "Apply")

def schedule(d, date=None):
    go(d, "/#showtimes?day=" + (date or META["northDate"]))
    located(d, ".times")
    wait(d, lambda _: bool(d.find_elements(By.CSS_SELECTOR, ".show-card")), "fixture show cards")

def north(d):
    return located(d, "//article[contains(@class,'show-card')][contains(.,'QA Cinema North')][contains(.,'QA Hall A')]", by=By.XPATH)

def open_map(d):
    schedule(d)
    r = north(d)
    detail = located(d, ".seat-preview", r)
    if not detail.get_property("open"):
        summary(d, "Select seats", r)
    return r

def seat(d, seat_label, state=None, root=None):
    suffix = f"[data-state='{state}']" if state else ""
    return located(d, f"button[aria-label^='{seat_label} ']{suffix}", root)

def select_seat(d, label, root):
    click(d, f"button[aria-label^='{label} ']", root)

def hold(d, root, label):
    select_seat(d, label, root)
    btn(d, "Hold selected seats", root)
    contains(d, "Seats held temporarily", root=root)
    located(d, ".hold-summary", root)

def pay(d, root, decline=False):
    click(d, ".hold-summary input[type=checkbox]", root)
    btn(d, "Simulate decline" if decline else "Confirm booking", root, partial=not decline)

def otp():
    key = base64.b32decode(os.environ["BOOKTIX_DEMO_ADMIN_TOTP_SECRET"])
    # Avoid submitting at a 30-second boundary.
    if time.time() % 30 > 26:
        time.sleep(5)
    digest = hmac.new(key, struct.pack(">Q", int(time.time())//30), hashlib.sha1).digest()
    i = digest[-1] & 15
    return f"{(int.from_bytes(digest[i:i+4], 'big') & 0x7fffffff) % 1000000:06d}"

def staff_login(d, email):
    login(d, email, os.environ["BOOKTIX_DEMO_ADMIN_PASSWORD"], staff=True)
    located(d, "#secondFactorCode")

def second_factor(d):
    fill(d, "#secondFactorCode", otp())
    btn(d, "Verify and sign in")
    located(d, "[aria-label='Administrator account']")

def logout(d):
    btn(d, "Sign out")
    located(d, "#loginEmail")

def seed_email_token(token, age="0 minutes"):
    digest = hashlib.sha256(token.encode()).hexdigest()
    expect(sql(f"UPDATE account SET verification_hash=decode('{digest}','hex'),verification_sent=now()-interval '{age}' WHERE email_key='{EMAIL}' RETURNING email_key") == EMAIL,
           "Synthetic email fixture not present")

def record(case_id, area, title, d, fn, needs=()):
    started = time.monotonic()
    blockers = [n for n in needs if not any(r["id"] == n and r["status"] == "PASS" for r in RESULTS)]
    detail = ""
    evidence = ""
    if blockers:
        status, detail = "BLOCKED", "Prerequisite: " + ", ".join(blockers)
    else:
        try:
            fn()
            status = "PASS"
        except Exception as exc:
            status = "FAIL"
            detail = f"{type(exc).__name__}: {str(exc).split('Stacktrace:')[0][:450]}"
            try:
                status_text = " | ".join(x.text for x in d.find_elements(By.CSS_SELECTOR, "[role='status'],.message-error") if x.is_displayed() and x.text)
                if status_text:
                    detail += " | UI: " + status_text[:400]
            except Exception:
                pass
        try:
            name = f"screenshots/{case_id}-{status.lower()}.png"
            if d.save_screenshot(str(OUT / name)):
                evidence = name
        except Exception:
            pass
    row = {"id": case_id, "area": area, "title": title, "status": status,
           "seconds": round(time.monotonic()-started, 2), "detail": detail, "evidence": evidence}
    RESULTS.append(row)
    print("UI_CASE " + json.dumps(row, ensure_ascii=True), flush=True)

def report():
    counts = {s: sum(r["status"] == s for r in RESULTS) for s in ("PASS", "FAIL", "BLOCKED")}
    data = {"applicationSha": os.getenv("APP_SHA","local"), "qaSha": os.getenv("GITHUB_SHA","local"),
            "runId": os.getenv("GITHUB_RUN_ID","local"), "environment": META, "counts": counts, "cases": RESULTS}
    (OUT / "report.json").write_text(json.dumps(data, indent=2))
    with (OUT / "results.csv").open("w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=["id","area","title","status","seconds","detail","evidence"])
        writer.writeheader()
        writer.writerows(RESULTS)
    esc = lambda x: html.escape(str(x))
    tr = "".join("<tr>" + "".join(f"<td>{esc(r[k])}</td>" for k in ["id","area","title","status","seconds","detail"]) +
                 (f"<td><a href='{esc(r['evidence'])}'>Screenshot</a></td>" if r["evidence"] else "<td>—</td>") +"</tr>" for r in RESULTS)
    executed = counts["PASS"]+counts["FAIL"]
    rate = 100*counts["PASS"]/executed if executed else 0
    (OUT / "report.html").write_text(f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>BookTix Selenium QA</title>
<style>body{{font:15px system-ui;margin:32px;color:#142536;background:#f5f7fa}}h1{{margin-bottom:5px}}.stats{{display:flex;gap:16px;flex-wrap:wrap;margin:32px 0}}.stats div{{background:white;border:1px solid #dbe3ec;padding:20px;min-width:105px;border-radius:8px}}.stats b{{display:block;font-size:25px}}table{{border-collapse:collapse;width:100%;background:white}}th,td{{text-align:left;padding:10px;border-bottom:1px solid #dbe3ec;vertical-align:top}}th{{background:#122f4a;color:white}}tr:nth-child(even){{background:#f2f5f8}}a{{color:#075a9d}}</style>
<h1>BookTix UI regression</h1><p>Application: {esc(data['applicationSha'])} &bull; Chrome {esc(META.get('browser','unknown'))} &bull; Run {esc(data['runId'])}</p>
<div class="stats"><div>Total<b>{len(RESULTS)}</b></div><div>Passed<b>{counts['PASS']}</b></div><div>Failed<b>{counts['FAIL']}</b></div><div>Blocked<b>{counts['BLOCKED']}</b></div><div>Executed pass rate<b>{rate:.1f}%</b></div></div>
<table><thead><tr><th>ID</th><th>Area</th><th>Scenario</th><th>Result</th><th>Seconds</th><th>Observation</th><th>Evidence</th></tr></thead><tbody>{tr}</tbody></table></html>""")
    print("UI_SUMMARY " + json.dumps(data | {"cases":None}, ensure_ascii=True), flush=True)
    return 1 if counts["FAIL"] or counts["BLOCKED"] or not RESULTS else 0

def run():
    META["northDate"] = sql("SELECT to_char(starts_at AT TIME ZONE 'Asia/Karachi','YYYY-MM-DD') FROM screening WHERE screening_id=900001")
    META["southDate"] = sql("SELECT to_char(starts_at AT TIME ZONE 'Asia/Karachi','YYYY-MM-DD') FROM screening WHERE screening_id=900002")
    g = browser()
    u = browser()
    a = browser()
    b = browser()
    r = lambda i, area, title, d, fn, needs=(): record(i, area, title, d, fn, needs)
    def home():
        go(g, "/"); located(g, "[aria-label='BookTix home']"); located(g, "nav[aria-label='Main navigation']")
        expect(len(g.find_elements(By.CSS_SELECTOR, "nav a")) == 4, "Four primary navigation links expected")
    r("UI-PUB-01","Public","Home and navigation render",g,home)
    def about():
        navigate(g, "About"); contains(g,"Your Cinema Experience Starts Here","h1")
    r("UI-PUB-02","Public","About navigation",g,about,["UI-PUB-01"])
    def contact():
        navigate(g,"Contact us"); contains(g,"Contact us","h1"); contains(g,"Booking assistance")
    r("UI-PUB-03","Public","Contact and support guidance",g,contact,["UI-PUB-01"])
    def catalog():
        catalogue(g); movie_search(g,TITLE); located(g, f"button[aria-label='Details for {TITLE}']")
    r("UI-CAT-01","Catalogue","Search returns seeded movie",g,catalog)
    def no_results():
        catalogue(g); movie_search(g,"NoSuchMovie-QA-987654"); contains(g,"No movies match these filters")
    r("UI-CAT-02","Catalogue","Unknown title displays empty state",g,no_results)
    def filters():
        catalogue(g); movie_search(g,TITLE); located(g,f"button[aria-label='Details for {TITLE}']")
        choose(g,"#genreFilter","Drama"); choose(g,"#languageFilter","English"); choose(g,"#movieSort","DURATION_ASC"); btn(g,"Apply")
        located(g,f"button[aria-label='Details for {TITLE}']")
        expect(located(g,"#movieSort").get_attribute("value")=="DURATION_ASC","Sort did not persist")
    r("UI-CAT-03","Catalogue","Genre, language and sort controls",g,filters)
    def detail():
        catalog(); click(g,f"button[aria-label='Details for {TITLE}']"); contains(g,TITLE,"#selected-movie-title"); contains(g,"Synthetic movie")
        btn(g,"Back to catalogue"); located(g,"#movieSearch")
    r("UI-CAT-04","Catalogue","Movie details and back navigation",g,detail)
    def clear():
        no_results(); btn(g,"Clear filters"); wait(g,lambda _: located(g,"#movieSearch").get_attribute("value")=="","cleared movie search")
        located(g,f"button[aria-label='Details for {TITLE}']")
    r("UI-CAT-05","Catalogue","Clear filters restores catalogue",g,clear)
    def show():
        schedule(g); contains(g,TITLE,root=north(g)); contains(g,"Standard PKR 800.00",root=north(g))
    r("UI-SHOW-01","Showtimes","Future screening and standard price",g,show)
    def show_filters():
        schedule(g); north(g)
        city=located(g,"//select[option[normalize-space(.)='All cities']]",by=By.XPATH)
        wait(g,lambda _: any(o.text=="QA North" for o in Select(city).options),"QA North city option")
        Select(city).select_by_visible_text("QA North")
        # The second select is located by its first-option label, independent of layout.
        branch=located(g,"//select[option[normalize-space(.)='All branches']]",by=By.XPATH)
        wait(g,lambda _: any(o.get_attribute("value")=="900001" for o in Select(branch).options),"QA North branch option")
        Select(branch).select_by_value("900001"); fill(g,"input[placeholder='Search by title']",TITLE)
        contains(g,"QA Cinema North",root=north(g))
        expect(all("QA Cinema North" in x.text for x in g.find_elements(By.CSS_SELECTOR,".show-card")),"Foreign branch shown")
    r("UI-SHOW-02","Showtimes","City, branch and movie filter",g,show_filters)
    def show_empty():
        schedule(g); fill(g,"input[placeholder='Search by title']","unknown-QA-988"); contains(g,"No matching shows.")
        btn(g,"Clear filters"); north(g)
    r("UI-SHOW-03","Showtimes","Empty state and clear filters",g,show_empty)
    def south():
        schedule(g,META["southDate"]); located(g,"//article[contains(@class,'show-card')][contains(.,'QA Cinema South')]",by=By.XPATH)
    r("UI-SHOW-04","Showtimes","Different day lists South cinema",g,south)
    def guest():
        root=open_map(g); contains(g,"Sign in to select seats",root=root)
        expect(not root.find_elements(By.CSS_SELECTOR,"[aria-label='Seat map']"),"Guest can access seat map")
    r("UI-SHOW-05","Showtimes","Guest booking requires sign-in",g,guest)
    def bad_reg():
        go(u,"/register"); register(u,password="short"); auth_submit(u)
        expect(bool(u.find_elements(By.CSS_SELECTOR,"#registerPassword:invalid")),"Short password accepted by browser")
    r("UI-AUTH-01","Authentication","Reject short registration password",u,bad_reg)
    def signup():
        register(u); auth_submit(u); contains(u,"Your account is ready.")
        located(u,"#loginEmail")
    r("UI-AUTH-02","Authentication","Customer registration succeeds",u,signup)
    def duplicate():
        register(u); auth_submit(u); located(u,".message-error")
        expect("/register" in u.current_url,"Duplicate registration unexpectedly navigated")
    r("UI-AUTH-03","Authentication","Duplicate account rejected",u,duplicate,["UI-AUTH-02"])
    def wrong():
        login(u,password="wrong-password-2026!"); located(u,".message-error")
        expect(not u.find_elements(By.CSS_SELECTOR,"[aria-label='Customer account']"),"Incorrect password authenticated")
    r("UI-AUTH-04","Authentication","Wrong password rejected",u,wrong,["UI-AUTH-02"])
    def login_ok():
        login(u); customer(u); contains(u,"Welcome, Selenium QA Customer","h1")
    r("UI-AUTH-05","Authentication","Valid customer signs in",u,login_ok,["UI-AUTH-02"])
    def unverified():
        root=open_map(u); contains(u,"Verify your email in Account",root=root)
        seat(u,"A01","AVAILABLE",root); select_seat(u,"A01",root)
        expect(not located(u,".//button[normalize-space(.)='Hold selected seats']",root,By.XPATH).is_enabled(),"Unverified customer can hold")
    r("UI-AUTH-06","Authentication","Unverified user cannot hold seats",u,unverified,["UI-AUTH-05"])
    tok = "v"*43
    def expired():
        seed_email_token(tok,"31 minutes"); go(u,"/email#verify="+tok); btn(u,"Verify email"); contains(u,"This link may have expired")
    r("UI-AUTH-07","Authentication","Expired verification link rejected",u,expired,["UI-AUTH-05"])
    def verified():
        seed_email_token(tok); go(u,"/email#verify="+tok); btn(u,"Verify email"); customer(u)
        expect(not u.find_elements(By.XPATH,"//summary[contains(.,'Verify your email before booking')]"),"Verification prompt remains")
    r("UI-AUTH-08","Authentication","Valid verification link activates booking",u,verified,["UI-AUTH-05"])
    def reused():
        go(u,"/email#verify="+tok); btn(u,"Verify email"); contains(u,"This link may have expired")
    r("UI-AUTH-09","Authentication","Verification link cannot be reused",u,reused,["UI-AUTH-08"])
    def profile():
        go(u,"/account"); customer(u)
        expect(located(u,"#profileEmail").get_property("readOnly"),"Email must be read-only")
        fill(u,"#profileName","Selenium Updated Customer"); btn(u,"Save profile"); contains(u,"Profile updated.")
        go(u,"/account"); contains(u,"Selenium Updated Customer","h1")
    r("UI-ACC-01","Account","Profile edit persists after reload",u,profile,["UI-AUTH-05"])
    def sessions():
        go(u,"/account"); contains(u,"Active sessions")
        panel=located(u,"//article[.//h2[normalize-space(.)='Active sessions']]",by=By.XPATH)
        btn(u,"Refresh",panel); contains(u,"This device",root=panel)
    r("UI-ACC-02","Account","Active session lists current device",u,sessions,["UI-AUTH-05"])
    def history_empty():
        go(u,"/bookings"); contains(u,"Booking history"); contains(u,"Your bookings will appear here after checkout")
    r("UI-ACC-03","Account","Empty booking history",u,history_empty,["UI-AUTH-05"])
    def states():
        root=open_map(u)
        for label,state in [("A01","AVAILABLE"),("A15","BOOKED"),("A16","BLOCKED")]:
            e=seat(u,label,state,root)
            expect(e.is_enabled()==(state=="AVAILABLE"),f"{label} enabled state incorrect")
    r("UI-SEAT-01","Seat map","Available, booked and blocked seat states",u,states,["UI-AUTH-08"])
    def pricing():
        root=open_map(u); seat(u,"A02","AVAILABLE",root); select_seat(u,"A02",root); select_seat(u,"A03",root)
        contains(u,"Selected tickets · 2/12",root=root); contains(u,"Subtotal · PKR 2,800",root=root)
        click(u,"button[aria-label='Remove A02']",root); contains(u,"Subtotal · PKR 1,200",root=root)
        select_seat(u,"A03",root); contains(u,"Selected tickets · 0/12",root=root)
    r("UI-SEAT-02","Seat map","VIP/premium subtotal and remove seat",u,pricing,["UI-AUTH-08"])
    def limit():
        root=open_map(u); seat(u,"A01","AVAILABLE",root)
        for n in range(1,13): select_seat(u,f"A{n:02}",root)
        contains(u,"Selected tickets · 12/12",root=root)
        expect(not seat(u,"A13","AVAILABLE",root).is_enabled(),"13th seat is selectable")
    r("UI-SEAT-03","Seat map","Maximum twelve seats",u,limit,["UI-AUTH-08"])
    def holding():
        root=open_map(u); seat(u,"A01","AVAILABLE",root); hold(u,root,"A01")
        contains(u,"Time remaining:",root=root)
        expect(not located(u,".checkout-actions button",root).is_enabled(),"Checkout without location confirmation enabled")
    r("UI-HOLD-01","Seat hold","Hold seats, countdown and confirmation gate",u,holding,["UI-AUTH-08"])
    def release():
        root=north(u); btn(u,"Release hold",root)
        wait(u,lambda _: not root.find_elements(By.CSS_SELECTOR,".hold-summary"),"hold summary removed")
        seat(u,"A01","AVAILABLE",root); contains(u,"Selected tickets · 0/12",root=root)
    r("UI-HOLD-02","Seat hold","Release restores inventory",u,release,["UI-HOLD-01"])
    def change_hold():
        root=open_map(u); seat(u,"A01","AVAILABLE",root); select_seat(u,"A01",root); hold(u,root,"A02")
        before=located(u,".hold-summary p",root).text
        original_id=located(u,".hold-summary b",root).text
        click(u,"button[aria-label='Remove A01']",root); select_seat(u,"A03",root); btn(u,"Update held seats",root)
        contains(u,"Seat selection updated.",root=root)
        expect(located(u,".hold-summary p",root).text==before,"Hold expiry changed")
        expect(located(u,".hold-summary b",root).text==original_id,"Hold ID changed")
        seat(u,"A01","AVAILABLE",root)
        contains(u,"PKR 2800.00",root=located(u,".hold-summary",root))
    r("UI-HOLD-03","Seat hold","Replace omitted seat; preserve hold ID and expiry",u,change_hold,["UI-AUTH-08"])
    def replaced_checkout():
        root=north(u); pay(u,root)
        contains(u,"confirmed · PKR 2800.00",root=root)
        seat(u,"A01","AVAILABLE",root); seat(u,"A02","BOOKED",root); seat(u,"A03","BOOKED",root)
    r("UI-PAY-01","Checkout","Checkout after seat replacement books only current seats",u,replaced_checkout,["UI-HOLD-03"])
    def cleanup():
        root=north(u)
        for e in root.find_elements(By.XPATH,".//button[normalize-space(.)='Release hold']"):
            if e.is_displayed() and e.is_enabled():
                e.click(); wait(u,lambda _: not root.find_elements(By.CSS_SELECTOR,".hold-summary"),"cleanup hold summary removed"); break
    # A failed replacement must not block independent fresh-hold checkout.
    try: cleanup()
    except Exception as exc: print("UI_CLEANUP " + str(exc)[:200],flush=True)
    def decline():
        root=open_map(u); seat(u,"A04","AVAILABLE",root); hold(u,root,"A04"); pay(u,root,True)
        contains(u,"Payment declined. Retry before the original hold expires.",root=root)
    r("UI-PAY-02","Checkout","Simulated decline retains active hold",u,decline,["UI-AUTH-08"])
    def retry():
        root=north(u); btn(u,"Confirm booking",root,partial=True)
        contains(u,"confirmed · PKR",root=root)
    r("UI-PAY-03","Checkout","Retry declined payment successfully",u,retry,["UI-PAY-02"])
    def fresh():
        root=open_map(u); seat(u,"A05","AVAILABLE",root); hold(u,root,"A05"); pay(u,root)
        contains(u,"confirmed · PKR",root=root); seat(u,"A05","BOOKED",root)
    r("UI-PAY-04","Checkout","Fresh hold successfully books and locks seat",u,fresh,["UI-AUTH-08"])
    def tickets():
        go(u,"/bookings"); located(u,".ticket-order")
        order=located(u,"//details[contains(@class,'ticket-order')][contains(.,'CONFIRMED')]",by=By.XPATH)
        click(u,"summary",order); contains(u,TITLE,root=order); contains(u,"Simulated payment",root=order)
        located(u,"a[download]",order)
    r("UI-TIX-01","Tickets","Confirmed order and PDF control",u,tickets,["UI-PAY-04"])
    def qr():
        btn(u,"Show QR"); img=located(u,"img.ticket-qr")
        wait(u,lambda _: img.get_property("complete") and img.get_property("naturalWidth")>0,"QR image rendered")
        btn(u,"Hide QR"); expect(not u.find_elements(By.CSS_SELECTOR,"img.ticket-qr"),"QR remains visible")
    r("UI-TIX-02","Tickets","QR image loads and hides",u,qr,["UI-TIX-01"])
    def pdf():
        click(u,"a[download]")
        result=wait(u,lambda _: next((p for p in (OUT/"downloads").glob("*.pdf") if p.stat().st_size>0),False),"Browser PDF download",20)
        expect(result.read_bytes().startswith(b"%PDF-"),"Downloaded file is not PDF")
        result.unlink() # Ticket files are not retained in shared evidence.
    r("UI-TIX-03","Tickets","Actual downloaded ticket is PDF",u,pdf,["UI-TIX-01"])
    def cancellation():
        go(u,"/account"); customer(u)
        summary(u,"Transactions & options",partial=True); summary(u,"Cancel booking"); btn(u,"Confirm cancellation")
        contains(u,"Booking cancelled. Refund history updated.")
        wait(u,lambda _: any("CANCELLED" in e.text for e in u.find_elements(By.CSS_SELECTOR,".ticket-order summary")),"Cancelled booking in history")
    r("UI-CARE-01","Aftercare","Cancel booking and reflect changed status",u,cancellation,["UI-PAY-04"])
    def support():
        go(u,"/account"); summary(u,"Contact branch support")
        root=located(u,"//details[summary[normalize-space(.)='Contact branch support']]",by=By.XPATH)
        choose(u,"select", "900001",root); fill(u,"input[name=subject]","Selenium QA Support",root)
        fill(u,"textarea[name=message]","Synthetic support request from browser QA.",root)
        btn(u,"Open request",root); contains(u,"Request opened."); contains(u,"Selenium QA Support")
    r("UI-CARE-02","Aftercare","Open branch support request",u,support,["UI-AUTH-05"])
    def changepw():
        go(u,"/account"); fill(u,"#currentPassword",PASSWORD); fill(u,"#newPassword",NEW_PASSWORD); btn(u,"Update password")
        contains(u,"Password changed.")
    r("UI-ACC-04","Account","Change customer password",u,changepw,["UI-AUTH-05"])
    def signed_out():
        logout(u); go(u,"/account"); located(u,"#loginEmail")
        expect(not u.find_elements(By.CSS_SELECTOR,"[aria-label='Customer account']"),"Signed-out user accesses private dashboard")
    r("UI-ACC-05","Account","Sign out protects account",u,signed_out,["UI-AUTH-05"])
    def new_password():
        login(u,password=NEW_PASSWORD); customer(u)
    r("UI-ACC-06","Account","Sign in using updated password",u,new_password,["UI-ACC-04","UI-ACC-05"])
    def admin_challenge():
        staff_login(a,ADMIN); contains(a,"One more step")
        expect(not a.find_elements(By.CSS_SELECTOR,"[aria-label='Administrator account']"),"Admin dashboard shown before OTP")
    r("UI-ADMIN-01","Admin","Staff password requires second factor",a,admin_challenge)
    def invalid_otp():
        fill(a,"#secondFactorCode","000000"); btn(a,"Verify and sign in"); located(a,".message-error")
        expect(not a.find_elements(By.CSS_SELECTOR,"[aria-label='Administrator account']"),"Invalid OTP authenticated")
    r("UI-ADMIN-02","Admin","Reject invalid second factor",a,invalid_otp,["UI-ADMIN-01"])
    def super_ok():
        staff_login(a,ADMIN); second_factor(a); contains(a,"Super Admin",".role-tag")
    r("UI-ADMIN-03","Admin","Super admin authentication",a,super_ok)
    def branches():
        btn(a,"View all branches"); contains(a,"QA Cinema North",".branch-list"); contains(a,"QA Cinema South",".branch-list")
    r("UI-ADMIN-04","Admin","Super admin can view both branches",a,branches,["UI-ADMIN-03"])
    def admin_panels():
        go(a,"/staff/access"); located(a,"[aria-label='Administrator account']")
        for name in ["Cinema management","Operations & service health","Review moderation & support"]: contains(a,name)
    r("UI-ADMIN-05","Admin","Operations, cinema, moderation panels",a,admin_panels,["UI-ADMIN-03"])
    def admin_movie():
        catalogue(a); btn(a,"Add movie",partial=True)
        for selector,value in [("#movieTitle","Selenium QA Added Movie"),("#movieDuration","95"),("#movieGenre","Drama"),
            ("#movieLanguage","English"),("#movieDescription","Synthetic movie created through Selenium.")]: fill(a,selector,value)
        btn(a,"Create movie"); contains(a,"Movie added to the catalogue.")
    r("UI-ADMIN-06","Admin","Create catalogue movie through UI",a,admin_movie,["UI-ADMIN-03"])
    def branch_login():
        staff_login(b,STAFF); second_factor(b); contains(b,"Branch Admin",".role-tag")
    r("UI-ROLE-01","Permissions","Branch admin authenticates with OTP",b,branch_login)
    def assigned():
        fill(b,"#branchId","900001"); btn(b,"View assigned branch"); contains(b,"QA Cinema North",".branch-list")
    r("UI-ROLE-02","Permissions","Assigned branch is accessible",b,assigned,["UI-ROLE-01"])
    def foreign():
        fill(b,"#branchId","900002"); btn(b,"View assigned branch"); located(b,".message-error")
        expect(not any("QA Cinema South" in x.text for x in b.find_elements(By.CSS_SELECTOR,".branch-list")),"Foreign branch data exposed")
    r("UI-ROLE-03","Permissions","Unassigned branch is denied",b,foreign,["UI-ROLE-01"])
    def branch_catalogue():
        catalogue(b); expect(not b.find_elements(By.CSS_SELECTOR,".catalogue-add"),"Branch admin sees super admin add control")
    r("UI-ROLE-04","Permissions","Branch admin cannot manage global catalogue",b,branch_catalogue,["UI-ROLE-01"])
    def staff_seats():
        root=open_map(b); contains(b,"Use a customer account to book seats.",root=root)
        expect(not root.find_elements(By.CSS_SELECTOR,"[aria-label='Seat map']"),"Staff can book as customer")
    r("UI-ROLE-05","Permissions","Staff cannot book customer seats",b,staff_seats,["UI-ROLE-01"])
    def mobile():
        g.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {"width":390,"height":844,"deviceScaleFactor":1,"mobile":True}); go(g,"/#catalogue"); located(g,".catalogue")
        expect(g.execute_script("return window.innerWidth <= 392 && document.documentElement.scrollWidth <= window.innerWidth + 2"),"Horizontal page overflow at 390px")
        located(g,"#movieSearch"); navigate(g,"Showtimes"); located(g,".times")
        expect(g.execute_script("return window.innerWidth <= 392 && document.documentElement.scrollWidth <= window.innerWidth + 2"),"Showtimes overflow at 390px")
    r("UI-RESP-01","Responsive","Mobile catalogue and showtimes fit viewport",g,mobile)
    def mobile_login():
        g.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {"width":390,"height":844,"deviceScaleFactor":1,"mobile":True}); go(g,"/login"); located(g,"#loginEmail"); located(g,"#loginPassword")
        expect(g.execute_script("return window.innerWidth <= 392 && document.documentElement.scrollWidth <= window.innerWidth + 2"),"Login overflows at 390px")
    r("UI-RESP-02","Responsive","Mobile login form fits viewport",g,mobile_login)

if __name__ == "__main__":
    try:
        run()
    finally:
        for d in BROWSERS:
            try: d.quit()
            except Exception: pass
        rc = report()
    raise SystemExit(rc)
