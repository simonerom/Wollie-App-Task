// Optional browser exercise of the public SDK preview. No account or network access.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');

async function exercise(browser, width) {
  const page = await browser.newPage({offline: true, viewport: {width, height: width === 320 ? 640 : 860}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.goto(pathToFileURL(path.resolve(process.argv[2] || 'dist/preview.html')).href);
  const frame = page.frameLocator('#app');
  const field = selector => frame.locator(selector);
  const click = selector => field(selector).click();
  async function review(text, decision = 'confirm') {
    await page.locator('#review').waitFor();
    assert((await page.locator('#changes').innerText()).includes(text));
    assert(await field('#close').isDisabled());
    await page.locator('#' + decision).click();
  }

  await field('.card').first().waitFor();
  const baseline = await field('.card').count();
  const overflow = await field('body').evaluate(el => {
    const root = el.ownerDocument.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  assert.equal(overflow, 0);
  await click('#list');
  await field('#tasks.list').waitFor();
  await click('#new');
  await field('#name').fill('Demo <script> example');
  await field('#details').fill('Line one\nLine two');
  await field('#priority').selectOption('critical');
  await field('#due').fill('2030-07-17');
  await click('#save');
  await review('Demo <script>', 'cancel');
  await field('#message').getByText(/annullata/).waitFor();
  assert.equal(await field('.card').count(), baseline);
  assert.equal(await field('#name').inputValue(), 'Demo <script> example');

  await click('#save');
  await review('Demo <script>');
  await field('#title').getByText('Demo <script>').waitFor();
  assert.equal(await field('#history article').count(), 1);
  await field('#comment').fill('My comment');
  await field('#move').selectOption('doing');
  await click('#change');
  await review('doing');
  await field('#badge').getByText('In corso').waitFor();
  assert.equal(await field('#comment').inputValue(), 'My comment');
  await click('#post');
  await review('My comment');
  await field('#history').getByText('My comment').waitFor();

  await click('#edit');
  await field('#name').fill('Updated title');
  await click('#clear');
  await click('#save');
  await review('Updated title');
  await field('#title').getByText('Updated title').waitFor();
  await field('#properties').getByText('Senza data').waitFor();
  assert.equal(await field('#history article').count(), 4);
  await click('#close');
  await field('#query').fill('Line one');
  await field('.card').nth(1).waitFor({state:'detached'});
  assert.equal(await field('.card').count(), 1);
  const picker = field('.card select');
  assert.equal(await picker.inputValue(), 'doing');
  assert.deepEqual(await picker.locator('option:enabled').evaluateAll(options => options.map(o=>o.value)),
    ['blocked','waiting','review','done','cancelled']);
  await picker.selectOption('blocked');
  await page.locator('#review').waitFor();
  assert.equal(await picker.inputValue(), 'doing');
  assert(!await field('#panel').isVisible());
  await review('blocked', 'cancel');
  await field('#notice').getByText(/annullata/).waitFor();
  assert.equal(await picker.inputValue(), 'doing');
  await picker.selectOption('blocked');
  await review('blocked');
  await field('#notice').getByText(/Bloccata/).waitFor();
  assert(!await field('#panel').isVisible());
  assert.equal(await picker.inputValue(), 'blocked');
  assert.deepEqual(await picker.locator('option:enabled').evaluateAll(options => options.map(o=>o.value)),
    ['doing','todo','cancelled']);
  await click('#board');
  await picker.selectOption('doing');
  await review('doing');
  await field('#notice').getByText(/In corso/).waitFor();
  assert.equal(await picker.inputValue(), 'doing');
  await click('.card .open');
  await field('#history article').nth(5).waitFor();
  assert.equal(await field('#history article').count(), 6);
  await click('#close');
  await field('#state').selectOption('waiting');
  await click('#empty button');
  await field('.card').nth(baseline).waitFor();
  await click('#board');
  assert.deepEqual(errors, []);
  await page.close();
  console.log('Task preview passed at', width, 'pixels');
}

async function main() {
  const browser = await chromium.launch({executablePath: process.env.CHROME_BIN,
    headless:true, chromiumSandbox:true});
  try {
    for (const width of [320, 375, 1280]) await exercise(browser, width);
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
