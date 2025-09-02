import puppeteer from "puppeteer";

const FACETEC_EMAIL = process.env.FACETEC_EMAIL || "hector.tembe@bluestringco.co";
const TARGET_URL = "https://dev.facetec.com/account?app=application1&tab=package-bundle-ids-domains";

export async function downloadLatestSDKKey(): Promise<string> {
  const browser = await puppeteer.launch({ headless: false, slowMo: 100 });
  const page = await browser.newPage();

  // Limpa cookies
  console.log("🔐 Limpando sessão atual...");
  await page.goto("https://dev.facetec.com/logout", { waitUntil: "networkidle2" });
  await page.deleteCookie(...(await page.cookies()));

  try {
    console.log("🔐 Acessando login da FaceTec...");
    await page.goto("https://dev.facetec.com/signin", { waitUntil: "networkidle2" });

    console.log("🔍 URL atual:", page.url());

    await page.waitForSelector('input[type="email"]', { timeout: 15000 });
    await page.type('input[type="email"]', FACETEC_EMAIL);

    // Clicar no botão de submit (único botão visível)
    await page.waitForSelector('button', { timeout: 10000 });
    await Promise.all([
      page.click('button'),
      page.waitForNavigation({ waitUntil: "networkidle2" }),
    ]);

    console.log("✅ Login efetuado. Redirecionando...");

    // Vai direto para página onde está a chave
    await page.goto(TARGET_URL, { waitUntil: "networkidle2" });

    // Espera a div com a SDK Key
    await page.waitForSelector(".sdk-production-key", { timeout: 10000 });

    const sdkKey = await page.$eval(".sdk-production-key", el => el.textContent?.trim());

    if (!sdkKey) throw new Error("Não foi possível extrair a chave.");

    console.log("🎯 SDK Key encontrada:", sdkKey);
    return sdkKey;
  } catch (err: any) {
    console.error("❌ Erro ao extrair SDK Key:", err.message);
    throw err;
  } finally {
    await browser.close();
  }
}


