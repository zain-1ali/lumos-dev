const axios = require('axios');
const cheerio = require('cheerio');

async function testZacks(symbol) {
  try {
    const { data } = await axios.get(`https://www.zacks.com/stock/quote/${symbol}`, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Referer': 'https://www.google.com/'
      }
    });
    const $ = cheerio.load(data);
    let rankText = $('.zr_rankbox .rank_view').text()?.trim() || '';
    if (!rankText) rankText = $('.rank_view').text()?.trim() || '';
    
    console.log(`[${symbol}] RANK TEXT:`, rankText);
    
    let rank = 3;
    if (rankText.includes('1-Strong Buy')) rank = 1;
    else if (rankText.includes('2-Buy')) rank = 2;
    else if (rankText.includes('3-Hold')) rank = 3;
    else if (rankText.includes('4-Sell')) rank = 4;
    else if (rankText.includes('5-Strong Sell')) rank = 5;

    if (rank === 3 && rankText === '') {
       const badge = $('.rank_badge').text().trim();
       console.log(`[${symbol}] BADGE TEXT:`, badge);
       if (badge === '1') rank = 1;
       else if (badge === '2') rank = 2;
       else if (badge === '3') rank = 3;
       else if (badge === '4') rank = 4;
       else if (badge === '5') rank = 5;
    }
    
    console.log(`[${symbol}] DETERMINED RANK:`, rank);
  } catch(e) {
    console.error(`ERROR for ${symbol}:`, e.message);
  }
}

testZacks('NVDA');
testZacks('AAPL');
