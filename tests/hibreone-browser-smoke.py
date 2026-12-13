import os,re
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright,expect

base=os.getenv('HIBRE_URL','http://127.0.0.1:8767/')
binary=os.getenv('CHROMIUM') or None
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=binary)
 failures=[]
 for width in (390,1280):
  c=b.new_context(viewport={'width':width,'height':844},service_workers='block')
  calls=[]; profile={}; errors=[]; http=[]
  def network(r):
   url=urlparse(r.request.url)
   if url.netloc==urlparse(base).netloc:
    return r.continue_()
   if not url.hostname or not url.hostname.endswith('.supabase.co'):
    return r.abort()
   end=url.path.split('/')[-1];calls.append(end)
   if end=='settings': return r.fulfill(json={'external':{'google':True,'azure':False}})
   if end=='authorize':
    args=parse_qs(url.query)
    assert args['provider']==['google'] and len(args['code_challenge'][0])==43
    return r.fulfill(status=302,headers={'location':base+'?hibre_auth=1&code=fake-code'})
   common={'access-control-allow-origin':'*','access-control-allow-methods':'POST, PUT, OPTIONS','access-control-allow-headers':'apikey, authorization, content-type'}
   if r.request.method=='OPTIONS': return r.fulfill(status=204,headers=common)
   if end=='token':
    body=r.request.post_data_json;assert body['auth_code']=='fake-code' and len(body['code_verifier'])==64
    return r.fulfill(json={'access_token':'mock-token','expires_in':3600,'user':{'id':'qa-adult','email':'qa-adult@example.invalid','user_metadata':profile}},headers=common)
   if end=='user':
    assert r.request.method=='PUT'
    profile.update(r.request.post_data_json['data'])
    return r.fulfill(json={'user_metadata':profile},headers=common)
   if end=='logout': return r.fulfill(status=204,headers=common)
   return r.abort()
  c.route('**/*',network)
  pg=c.new_page();pg.set_default_timeout(4000)
  pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.on('response',lambda r:http.append((r.status,r.url)) if r.status>=400 and r.url.startswith(base) else None)
  def test(label,fn):
   try:
    pg.goto(base,wait_until='domcontentloaded'); fn()
    print(width,'PASS',label)
   except Exception as e:
    failures.append((width,label));print(width,'FAIL',label,str(e).split('Call log')[0][:330])
    import traceback; traceback.print_exc()
  def go(name):
   pg.evaluate('(s)=>openAppSection(s)',name)
   return pg.locator('.panel.active')
  def bible():
   a=go('bible');a.get_by_role('button',name=re.compile('Genesis')).first.click()
   a.get_by_role('button',name=re.compile(r'^1$')).first.click()
   expect(a.locator('#bibleView')).to_contain_text(re.compile('ዘፍጥረት|Genesis'))
   assert pg.evaluate('document.documentElement.scrollWidth <= innerWidth')
  def search():
   a=go('search');a.get_by_placeholder('Search in English or Amharic').fill('Amharic Academy')
   a.locator('article').filter(has_text='Amharic Academy').first.get_by_role('button').click()
   expect(pg.locator('#panel-amharic-academy')).to_be_visible()
   expect(pg.locator('#amharicAcademyView')).to_contain_text('Personal',ignore_case=True)
  def academy():
   a=go('language-academy');a.get_by_role('button',name=re.compile('^Alphabet')).first.click()
   expect(a).to_contain_text('ሀ')
   a.get_by_role('button',name=re.compile('^Games')).first.click()
   expect(a).to_contain_text('Games',ignore_case=True)
   a.get_by_role('button',name=re.compile('Fidel memory match')).click()
   cards=a.locator('.ag-memory button')
   expect(cards).to_have_count(12)
   cards.first.click()
   assert cards.first.inner_text()!='?'
  def tutor():
   a=go('language-academy')
   a.get_by_role('button',name=re.compile('Start personal tutoring')).click()
   goal=a.get_by_label('Learning goal'); length=a.get_by_label('Session length')
   length.select_option('8'); goal.select_option('0')
   expect(length).to_have_value('4')
   assert length.locator('option[value="8"]').evaluate('el => el.disabled')
   a.get_by_role('button',name='Start one-to-one practice').click()
   expect(a.get_by_label('Tutoring progress')).to_have_attribute('max','4')
   for _ in range(4):
    a.get_by_role('button',name='Show me the answer').click()
    a.get_by_role('button',name='Continue →').click()
   expect(a).to_contain_text('0 / 4 independent correct answers')
   a.get_by_role('button',name='Review assisted or missed questions').click()
   expect(a).to_contain_text('Mistake review')
   a=go('assistant-learning')
   a.get_by_role('textbox',name='Question').fill('Give me Amharic practice')
   a.get_by_role('button',name=re.compile('^Ask')).first.click()
   expect(a.locator('.ezra-answer').last).to_contain_text('practice',ignore_case=True)
  def shop():
   a=go('shop');a.get_by_role('button',name='Save to shopping list').first.click()
   expect(a).to_contain_text('Shopping list',ignore_case=True)
   assert not [r for r in calls if 'stripe' in r]
  def account():
   pg.locator('#hibreSignUp').click()
   d=pg.locator('dialog[open]');expect(d.get_by_role('heading',name=re.compile('Create an account'))).to_be_visible()
   d.get_by_role('button',name=re.compile('Open adult sign-in test')).click()
   expect(d.get_by_role('heading',name=re.compile('Create an account'))).to_be_visible()
   assert d.get_by_role('button',name=re.compile('Send verification code')).count()==0
   assert d.get_by_role('button',name=re.compile('Microsoft')).count()==0
   google=d.get_by_role('button',name=re.compile('Continue with Google'))
   expect(google).to_be_disabled()
   d.get_by_role('checkbox').first.check()
   expect(google).to_be_enabled()
   google.click()
   expect(d.get_by_label(re.compile('First name'))).to_be_visible()
   d.get_by_label(re.compile('First name')).fill('Test')
   d.get_by_label(re.compile('Last name')).fill('Adult')
   d.get_by_role('checkbox').check()
   d.get_by_role('button',name=re.compile('Save profile')).click()
   expect(d).to_contain_text('Signed in')
   d.get_by_role('button',name=re.compile('Add practice learner')).click()
   expect(d).to_contain_text('Practice learner 1')
   d.get_by_role('button',name=re.compile('Sign out')).click()
   expect(d).to_contain_text('Signed out on this device')
   assert profile.get('hibre_profile_completed') is True
  for label,fn in [('Bible book, chapter, viewport',bible),('search to Amharic Academy',search),('alphabet and games navigation',academy),('EzraAI tutor prompt',tutor),('shop save without purchase',shop),('mock Google registration, profile, practice learner, sign-out',account)]:
   test(label,fn)
  print(width,'JS errors:',errors,'HTTP errors:',http)
  if errors or http:failures.append((width,'runtime errors'))
  c.close()
 print('Defects:',failures)
 if failures:raise SystemExit(1)
