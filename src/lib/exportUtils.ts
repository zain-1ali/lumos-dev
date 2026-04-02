import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const exportPortfolioToPDF = (assets: any[], summary: any) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.setTextColor(40);
  doc.text('Portfolio Assets Report', 14, 22);

  // Summary Information
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text(`Total Market Value: $${summary.totalValue.toLocaleString()}`, 14, 32);
  doc.text(`Total Assets: ${assets.length}`, 14, 38);
  doc.text(`Date Exported: ${new Date().toLocaleDateString()}`, 14, 44);

  // Table Data
  const tableColumn = [
    'Symbol',
    'Name',
    'Asset Class',
    'Qty',
    'Price',
    'Market Value',
    'Target (%)',
    'Allocation (%)',
    'Zacks Rank'
  ];

  const tableRows = assets.map((asset) => {
    const currentAllocation = summary.totalValue > 0 
      ? ((asset.totalValue / summary.totalValue) * 100).toFixed(1) 
      : '0.0';
    
    return [
      asset.symbol || 'N/A',
      asset.name || 'N/A',
      asset.assetClass || 'US Stocks',
      asset.quantity.toString(),
      `$${asset.price.toFixed(2)}`,
      `$${asset.totalValue.toLocaleString()}`,
      `${(asset.targetAllocation || 0).toFixed(1)}%`,
      `${currentAllocation}%`,
      asset.zacksRating || 'N/A'
    ];
  });

  // Generate Table
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 50,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [42, 122, 155] }, // Matches you UI primary color
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(10);
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.getWidth() / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  // Save the PDF
  doc.save(`Lumos_Portfolio_Export_${new Date().toISOString().split('T')[0]}.pdf`);
};
