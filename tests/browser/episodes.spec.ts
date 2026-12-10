import { expect, test, type Page } from '@playwright/test';

const brand = 'rust-is-not-hard.com';

function appUrl(path = '/') {
    const origin = process.env.BROWSER_TEST_URL;
    if (!origin) {
        throw new Error('Playwright did not find the local Laravel server address.');
    }
    return new URL(path, origin).href;
}

test.beforeEach(async ({ context, page }) => {
    const origin = new URL(appUrl()).origin;
    await context.route('**/*', async (route) => {
        const url = new URL(route.request().url());
        if (url.origin === origin) {
            await route.continue();
        } else if (url.origin === 'https://i.ytimg.com' && route.request().resourceType() === 'image') {
            await route.fulfill({
                contentType: 'image/svg+xml',
                body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"/>',
            });
        } else if (url.origin === 'https://www.youtube-nocookie.com' && url.pathname.startsWith('/embed/')) {
            await route.fulfill({ contentType: 'text/html', body: '<p>Stubbed video player</p>' });
        } else {
            await route.abort('blockedbyclient');
        }
    });
    await page.goto(appUrl());
});

test('opens an episode by keyboard and returns focus to the index', async ({ page }) => {
    const main = page.getByRole('main');
    const episode = page.getByRole('link', { name: 'Episode 03 Option vs Result (No Null, No Exceptions)' });

    await expect(page.getByRole('heading', { name: brand, level: 1 })).toBeVisible();
    await expect
        .poll(() => episode.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    await expect(main).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(episode).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(appUrl('/episodes/option-vs-result'));
    await expect(
        page.getByRole('heading', { name: 'Option vs Result (No Null, No Exceptions)', level: 1 }),
    ).toBeVisible();
    await expect(main).toBeFocused();
    await expect(page.frameLocator('iframe[title^="Video:"]').getByText('Stubbed video player')).toBeVisible();

    await page.getByRole('link', { name: 'Back to episodes' }).click();
    await expect(page).toHaveURL(appUrl());
    await expect(page.getByRole('heading', { name: brand, level: 1 })).toBeVisible();
    await expect(main).toBeFocused();
});

async function expectPhoneWidthWithoutOverflow(page: Page) {
    const { clientWidth, scrollWidth } = await page.locator('html').evaluate((html) => ({
        clientWidth: html.clientWidth,
        scrollWidth: html.scrollWidth,
    }));
    expect(clientWidth).toBe(320);
    expect(scrollWidth).toBe(clientWidth);
}

test.describe('320 px phone', () => {
    test.use({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });

    test('fits the landing page and the episode with its transcript expanded', async ({ page }) => {
        const episode = page.getByRole('link', { name: 'Episode 02 Variables, Types, Functions, and More' });
        await expect(episode).toBeVisible();
        await expectPhoneWidthWithoutOverflow(page);
        await episode.tap();

        await expect(page).toHaveURL(appUrl('/episodes/variables-types-functions-and-more'));
        const player = page.locator('iframe[title^="Video:"]');
        await expect(player).toBeVisible();
        const playerBounds = await player.boundingBox();
        expect(playerBounds?.height ?? 0).toBeGreaterThanOrEqual(200);
        await expectPhoneWidthWithoutOverflow(page);

        const transcript = page.getByText('Transcript', { exact: true });
        const captionNotice = page.getByText('Auto-generated English captions from YouTube.', { exact: false });
        await expect(captionNotice).toBeHidden();
        await transcript.tap();
        await expect(captionNotice).toBeVisible();
        await expectPhoneWidthWithoutOverflow(page);
        await transcript.tap();
        await expect(captionNotice).toBeHidden();
    });
});
