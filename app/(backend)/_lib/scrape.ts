import "server-only"
import { chromium } from 'playwright';

export default async function ImageScrapper(url:string) {
  
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    
    // Wait for photo gallery thumbnails to load
    await page.waitForSelector('img[src^="https://"]', { timeout: 10000 });

    // Scroll and collect images
    const images = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.map(img => img.src).filter(src => src.includes('googleusercontent'));
    });

    await browser.close();
    return images;
  } catch (error) {
    await browser.close();
    console.error(error);
    return [];
  }
}
