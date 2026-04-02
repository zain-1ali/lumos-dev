import yahooFinance from 'yahoo-finance2';

async function test() {
  const quote = await yahooFinance.quote('NVDA');
  console.log(quote);
}

test();
