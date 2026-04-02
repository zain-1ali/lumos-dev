const axios = require('axios');
const cheerio = require('cheerio');

async function testZacks() {
  const symbol = 'NVDA';
  try {
    const { data } = await axios.get(`https://www.zacks.com/stock/quote/${symbol}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      }
    });
    const $ = cheerio.load(data);
    let rankText = $('.zr_rankbox .rank_view').text()?.trim() || '';
    if (!rankText) rankText = $('.rank_view').text()?.trim() || '';
    
    console.log("RANK TEXT:", rankText);
  } catch(e) {
    console.error("ERROR:", e.message);
  }
}

testZacks();
