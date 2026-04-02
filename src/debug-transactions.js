const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const transactions = await prisma.transaction.findMany({
    include: { asset: true }
  });
  console.log('Total transactions:', transactions.length);
  if (transactions.length > 0) {
     console.log('First transaction sample:', JSON.stringify(transactions[0], null, 2));
  }
}

check();
