import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import profiles from '../src/data/resume-profiles.json' with {type:'json'};

const origin = process.argv[2] || 'http://127.0.0.1:4357';
const browser = await chromium.launch({channel:'chrome', headless:true});
try {
  for (const width of [320,390,768,1440]) {
    const page = await browser.newPage({viewport:{width,height:900}, isMobile:width<600,
      hasTouch:width<600, reducedMotion:'reduce'});
    for (const path of ['/', '/resumes/', '/software/', '/systems/', '/security/', '/atlas/?realm=media']) {
      await page.goto(origin+path);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width,path);
      if (path === '/') {
        await page.locator('[data-domain]').nth(1).click();
        assert.ok(await page.locator('.meridian__node.is-lit').count());
        await page.locator('.more-work summary').click();
        assert.equal(await page.locator('#systems .sys-card:visible').count(),8);
      }
      if (path.startsWith('/atlas')) {
        assert.equal(await page.locator('.atlas-tile:visible').count(),4);
        await page.locator('[data-realm="all"]').click();
        assert.ok(await page.locator('.atlas-tile:visible').count() >= 26, 'Expected at least 26 atlas tiles');
      }
      if (path === '/resumes/') {
        for (const profile of profiles) {
          const row = page.locator('#'+profile.slug);
          await row.locator('summary').click();
          assert.ok((await row.innerText()).includes(profile.summary));
          const event = page.waitForEvent('download');
          await row.locator('a[download]').click();
          const file = await event;
          assert.equal(file.suggestedFilename(),profile.filename);
          assert.deepEqual(await readFile(await file.path()),await readFile(new URL('../public/resumes/'+profile.filename,import.meta.url)));
        }
      }
    }
    console.log(width,'PASS');
    await page.close();
  }
} finally { await browser.close(); }
