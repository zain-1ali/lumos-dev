'use client'
import React from 'react';

import { format } from 'date-fns';
import { ArrowDownLeft, ArrowUpRight, Calendar, ChevronDown, Download, Funnel, History, Loader2, TrendingDown, TrendingUp, X } from 'lucide-react';

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function TradeHistoryModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [trades, setTrades] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [actionFilter, setActionFilter] = React.useState<string>('All');
  const [statusFilter, setStatusFilter] = React.useState<string>('All');

  React.useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetch('/api/transactions')
        .then(res => res.json())
        .then(data => {
          if (!Array.isArray(data)) return;
          setTrades(data.map((t: any) => {
            const dateObj = t.createdAt ? new Date(t.createdAt) : new Date();
            const isValidDate = !isNaN(dateObj.getTime());
            
            return {
              date: isValidDate ? format(dateObj, 'yyyy-MM-dd') : 'N/A',
              time: isValidDate ? format(dateObj, 'hh:mm a') : 'N/A',
              action: (t.type || 'TRADE').toUpperCase(),
              symbol: t.asset?.symbol || t.symbol || '?',
              name: t.asset?.name || t.name || 'Unknown Asset',
              qty: t.quantity || 0,
              price: t.price || 0,
              total: (t.quantity || 0) * (t.price || 0),
              status: "COMPLETED" // Default status as mapped in the backend
            };
          }));
        })
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredTrades = trades.filter(trade => {
    const actionMatch = actionFilter === 'All' || trade.action === actionFilter.toUpperCase();
    const statusMatch = statusFilter === 'All' || trade.status === statusFilter.toUpperCase();
    return actionMatch && statusMatch;
  });

  const totalBuys = filteredTrades.filter(t => t.action === 'BUY').reduce((sum, t) => sum + t.total, 0);
  const totalSells = filteredTrades.filter(t => t.action === 'SELL').reduce((sum, t) => sum + t.total, 0);

  const handleExportPDF = () => {
    try {
      const { default: jsPDF } = require('jspdf');
// ... [rest of the function handled by replace_file_content scope]
      const { default: autoTable } = require('jspdf-autotable');

      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(22);
      doc.setTextColor(12, 12, 14); // Dark color
      doc.text("Lumos Trade History", 14, 22);
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated on ${format(new Date(), 'yyyy-MM-dd HH:mm')}`, 14, 28);
      
      // Summary Stats
      doc.setFontSize(12);
      doc.setTextColor(59, 130, 246); // Blue
      doc.text(`Total Buys: $${totalBuys.toLocaleString()}`, 14, 40);
      doc.setTextColor(239, 68, 68); // Red
      doc.text(`Total Sells: $${totalSells.toLocaleString()}`, 80, 40);
      doc.setTextColor(34, 197, 94); // Green
      doc.text(`Total Trades: ${filteredTrades.length}`, 150, 40);

      // Table
      const tableColumn = ["Date", "Type", "Symbol", "Quantity", "Price", "Total", "Status"];
      const tableRows = filteredTrades.map(trade => [
        `${trade.date} ${trade.time}`,
        trade.action,
        trade.symbol,
        trade.qty,
        `$${trade.price.toFixed(2)}`,
        `$${trade.total.toLocaleString()}`,
        trade.status
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 50,
        theme: 'striped',
        headStyles: { fillColor: [12, 12, 14], textColor: [255, 255, 255] },
        styles: { fontSize: 9 },
        alternateRowStyles: { fillColor: [245, 245, 245] }
      });

      doc.save(`Lumos_Trade_History_${format(new Date(), 'yyyyMMdd_HHmm')}.pdf`);
    } catch (error) {
      console.error("PDF Export failed:", error);
    }
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-3 animate-in fade-in duration-300" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative w-full max-w-[1149px] h-full sm:h-auto max-h-screen sm:max-h-[90vh] bg-[#0c0c0e] border-t sm:border border-zinc-700/50 rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">

        {/* Header - Sticky */}
        <div className="shrink-0 px-8 py-6 flex justify-between items-center border-b border-white/8 bg-white/3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Trade History</h2>
            <p className="text-[14px] text-white/50 font-normal mt-1">View and analyze your portfolio rebalancing transactions</p>
          </div>
          <button onClick={onClose} className="p-2.5 text-white transition-all bg-zinc-900 rounded-2xl border border-zinc-700/50 active:scale-90">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto custom-scrollbar  space-y-8">

          {isLoading && (
            <div className="flex items-center justify-center p-12">
               <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          )}

          {!isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-6 sm:p-5">
              {/* Total Buys */}
              <div className="bg-[#3B82F6]/8 border border-[#3B82F6]/20 rounded-2xl px-6 py-4">
                <div className="flex items-center gap-2 text-white/60 text-[12px] font-normal uppercase tracking-wider mb-3">
                  <TrendingUp className="w-4 h-4 text-[#3B82F6]" />
                  <span>Total Buys</span>
                </div>
                <div className="text-[24px] font-semibold text-[#3B82F6] tracking-tight">${totalBuys.toLocaleString()}</div>
              </div>

              {/* Total Sells */}
              <div className="bg-[#EF4444]/8 border border-[#EF4444]/20 rounded-2xl px-6 py-4">
                <div className="flex items-center gap-2 text-white/60 text-[12px] font-normal uppercase tracking-wider mb-3">
                  <TrendingDown className="w-4 h-4 text-[#EF4444]" />
                  <span>Total Sells</span>
                </div>
                <div className="text-[24px] font-semibold text-[#EF4444] tracking-tight">${totalSells.toLocaleString()}</div>
              </div>

              {/* Total Trades */}
              <div className="bg-[#22C55E]/8 border border-[#22C55E]/20 rounded-2xl px-6 py-4">
                <div className="flex items-center gap-2 text-white/60 text-[12px] font-normal uppercase tracking-wider mb-3">
                  <Calendar className="w-4 h-4 text-[#22C55E]" />
                  <span>Total Trades</span>
                </div>
                <div className="text-[24px] font-semibold text-[#22C55E] tracking-tight">{filteredTrades.length}</div>
              </div>
            </div>
          )}

          {/* Filters & Export Row */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between px-6">
            <div className="flex flex-wrap gap-3 w-full sm:w-auto items-center">
              <div className="flex items-center justify-center sm:justify-start">
                <Funnel className="w-4 h-4 text-white/50 shrink-0" />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[12px] font-normal text-white/50">Action:</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="bg-[#161618] border border-zinc-800 rounded-full px-4 h-9 
                     text-[12px] text-zinc-400 flex items-center justify-between min-w-[110px] 
                     hover:bg-[#161618] hover:border-zinc-700 transition-colors"
                    >
                      <span className="text-white text-[12px] font-normal">{actionFilter}</span>
                      <ChevronDown className="w-4 h-4 text-white" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-[#161618] border-zinc-700 text-white min-w-[110px] z-[140]">
                    <DropdownMenuItem className="focus:bg-zinc-800 focus:text-white cursor-pointer" onClick={() => setActionFilter('All')}>All</DropdownMenuItem>
                    <DropdownMenuItem className="focus:bg-zinc-800 focus:text-white cursor-pointer" onClick={() => setActionFilter('Buy')}>Buy</DropdownMenuItem>
                    <DropdownMenuItem className="focus:bg-zinc-800 focus:text-white cursor-pointer" onClick={() => setActionFilter('Sell')}>Sell</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Status Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-normal text-white/50">Status:</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="bg-[#161618] border border-zinc-800 rounded-full px-4 h-9 
                     text-[12px] text-zinc-400 flex items-center justify-between min-w-[130px]
                     hover:bg-[#161618] hover:border-zinc-700 transition-colors"
                    >
                      <span className="text-white text-[12px] font-normal">{statusFilter}</span>
                      <ChevronDown className="w-4 h-4 text-white" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-[#161618] border-zinc-700 text-white min-w-[130px] z-[140]">
                    <DropdownMenuItem className="focus:bg-zinc-800 focus:text-white cursor-pointer" onClick={() => setStatusFilter('All')}>All</DropdownMenuItem>
                    <DropdownMenuItem className="focus:bg-zinc-800 focus:text-white cursor-pointer" onClick={() => setStatusFilter('Completed')}>Completed</DropdownMenuItem>
                    <DropdownMenuItem className="focus:bg-zinc-800 focus:text-white cursor-pointer" onClick={() => setStatusFilter('Pending')}>Pending</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>


            <button 
              onClick={handleExportPDF}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-[#3B82F6]/10 hover:bg-[#2563EB]/20 text-[#3B82F6] rounded-2xl text-[12px] font-bold transition-all active:scale-95 border border-[#3B82F6]/20"
            >
              <Download className="w-4 h-4" />
              Export to PDF
            </button>
          </div>

          {/* Transactions: Card View (Mobile) / Table View (Desktop) */}
          <div className="w-full">
            {/* MOBILE: CARD LIST */}
            <div className="sm:hidden space-y-4">
              {filteredTrades.map((trade, i) => (
                <div key={i} className="bg-zinc-900/20 border border-zinc-800/40 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-[14px] font-semibold text-white">{trade.symbol}</div>
                      <div className="text-[11px] text-zinc-500 mt-0.5">{trade.name}</div>
                    </div>
                    <div className={`px-2.5 py-1 rounded-full text-[12px] font-semibold border flex items-center gap-1 ${trade.action === 'BUY' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'
                      }`}>
                      {trade.action === 'BUY' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownLeft className="w-3 h-3" />}
                      {trade.action}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <p className="text-[12px] text-zinc-600 font-semibold uppercase text-center tracking-wider">Total Value</p>
                      <p className="text-white text-[14px] font-semibold text-center">${trade.total.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[12px] text-zinc-600 font-semibold uppercase tracking-wider">Qty @ Price</p>
                      <p className="text-zinc-400 text-[14px] font-semibold">{trade.qty} @ ${trade.price.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-zinc-800/40">
                    <span className="text-[11px] text-zinc-500">{trade.date} • {trade.time}</span>
                    <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest">{trade.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden sm:block overflow-x-auto mb-4">
            <div className='border-b border-white/10'></div>
            <table className=" text-left w-full max-w-[1132px]">
              <thead className="text-[12px] text-white/50 font-semibold uppercase border border-white/8 bg-white/3">
                <tr>
                  <th className="py-4 pl-6">Date & Time</th>
                  <th className="py-4 text-center">Action</th>
                  <th className="py-4">Security</th>
                  <th className="py-4 text-right">Quantity</th>
                  <th className="py-4 pl-3 text-right">Price</th>
                  <th className="py-4 text-right">Total Value</th>
                  <th className="py-4 text-right pr-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredTrades.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-20 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3 opacity-40">
                        <History className="w-12 h-12 text-zinc-500" />
                        <p className="text-[16px] font-medium text-zinc-400">No transactions recorded yet</p>
                        <p className="text-[13px] text-zinc-500 max-w-[300px] mx-auto">Execute a rebalance from your dashboard to see your trade history here.</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredTrades.map((trade, i) => (
                  <tr key={i} className="group hover:bg-white/[0.01] transition-colors">
                    <td className="py-5">
                      <div className="text-[14px] font-medium text-white tracking-tight pl-6">{trade.date}</div>
                      <div className="text-[12px] font-normal text-white/40 pl-6">{trade.time}</div>
                    </td>
                    <td className="py-5">
                      <div className={`mx-auto w-20 text-center py-1 rounded-full text-[12px] font-semibold border flex items-center justify-center gap-1 ${trade.action === 'BUY' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'
                        }`}>
                        {trade.action === 'BUY' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownLeft className="w-3.5 h-3.5" />}
                        {trade.action}
                      </div>
                    </td>
                    <td className="py-5">
                      <div className="text-[14px] font-semibold text-white">{trade.symbol}</div>
                      <div className="text-[12px] font-normal text-white/40">{trade.name}</div>
                    </td>
                    <td className="py-5 text-right text-[14px] text-white font-normal">{trade.qty}</td>
                    <td className="py-5 text-right text-[14px] pl-3 text-white font-normal">${trade.price.toFixed(2)}</td>
                    <td className="py-5 text-right text-[14px] font-semibold text-white tracking-tight">${trade.total.toLocaleString()}</td>
                    <td className="py-5 text-right">
                      <span className="text-[12px] font-semibold text-[#22C55E] bg-[#22C55E]/10 px-2.5 py-1 rounded-2xl mr-6">
                        {trade.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className='border-b border-white/8'></div>
          </div>
        </div>

        {/* Custom Scrollbar Styling */}
        <style jsx global>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 5px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #27272a;
            border-radius: 10px;
          }
        `}</style>
      </div>
    </div>
  );
}