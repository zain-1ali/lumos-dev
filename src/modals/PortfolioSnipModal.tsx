'use client'
import React, { useRef, useState } from 'react';

import { AlertCircle, CheckCircle2, FileImage, Loader2, Plus, Scissors, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

import { extractAssetsFromScreenshotAction, savePortfolioAction } from '@/app/actions/portfolio';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PortfolioSnipModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PortfolioSnipModal({ isOpen, onClose }: PortfolioSnipModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'processing' | 'review' | 'saving' | 'success' | 'error'>('idle');
  const [extractedAssets, setExtractedAssets] = useState<any[]>([]);
  const [screenshotBase64, setScreenshotBase64] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error("Please select an image file.");
        return;
      }
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setUploadStatus('idle');
    }
  };

  const startExtraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !title) {
      toast.error("Please provide both a title and a screenshot.");
      return;
    }

    setIsLoading(true);
    setUploadStatus('uploading');

    try {
      const formData = new FormData();
      formData.append('screenshot', selectedFile);

      // Start processing status after a short delay
      setTimeout(() => setUploadStatus('processing'), 1000);

      const result = await extractAssetsFromScreenshotAction(formData);

      setExtractedAssets(result.assets);
      setScreenshotBase64(result.screenshotBase64);
      setUploadStatus('review');
    } catch (error: any) {
      setUploadStatus('error');
      toast.error(error.message || "Failed to process portfolio.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePortfolio = async () => {
    setIsLoading(true);
    setUploadStatus('saving');
    try {
      await savePortfolioAction({
        title,
        screenshotBase64,
        assets: extractedAssets
      });
      setUploadStatus('success');
      toast.success("Portfolio saved successfully!");
      setTimeout(() => {
        onClose();
        resetForm();
      }, 2000);
    } catch (error: any) {
      setUploadStatus('error');
      toast.error(error.message || "Failed to save portfolio.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateAsset = (index: number, field: string, value: any) => {
    const newAssets = [...extractedAssets];
    newAssets[index] = { ...newAssets[index], [field]: value };
    setExtractedAssets(newAssets);
  };

  const removeAsset = (index: number) => {
    setExtractedAssets(extractedAssets.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setTitle('');
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadStatus('idle');
    setExtractedAssets([]);
    setScreenshotBase64('');
    setIsLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 font-sans">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
        onClick={!isLoading ? onClose : undefined}
      />

      <div className="relative w-full max-w-[640px] bg-[#0c0c0e] border border-zinc-800/60 rounded-[32px] shadow-[0_0_80px_rgba(59,130,246,0.15)] flex flex-col overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-500 max-h-[90vh]">

        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-8 sm:px-10 pt-8 pb-4 bg-[#0c0c0e]">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[20px] font-bold text-white tracking-tight">
                {uploadStatus === 'review' ? 'Review Extracted Assets' : 'Snip It'}
              </h2>
              {uploadStatus !== 'review' && <p className="text-[12px] text-zinc-500 font-medium tracking-wide">AI-Powered Portfolio Import</p>}
            </div>
          </div>
          {!isLoading && (
            <button
              onClick={onClose}
              className="p-2 text-zinc-500 hover:text-white bg-zinc-900/50 hover:bg-zinc-800 rounded-full transition-all active:scale-90 border border-zinc-800/40"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {uploadStatus === 'success' ? (
          <div className="p-16 flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in duration-500">
            <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 border border-green-500/20 scale-110">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Success!</h3>
              <p className="text-zinc-400 max-w-[280px]">Your portfolio has been processed and saved correctly.</p>
            </div>
          </div>
        ) : uploadStatus === 'review' ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 px-8 sm:px-10 pb-6 pt-2 overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                <p className="text-[13px] text-zinc-500 mb-6 bg-zinc-900/40 p-3 rounded-xl border border-zinc-800/50">
                  We've extracted the following assets. Please verify ticker symbols, quantities, and prices. Correct any errors before continuing.
                </p>

                {extractedAssets.map((asset, idx) => (
                  <div key={idx} className="group relative bg-[#161618] border border-zinc-800/50 rounded-2xl p-4 transition-all hover:border-blue-500/30">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-1">Ticker</Label>
                        <Input
                          value={asset.symbol}
                          onChange={(e) => updateAsset(idx, 'symbol', e.target.value)}
                          className="h-10 bg-black/20 border-zinc-800 text-xs font-bold text-white uppercase rounded-lg focus:ring-blue-500/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-1">Qty</Label>
                        <Input
                          value={asset.quantity}
                          onChange={(e) => updateAsset(idx, 'quantity', e.target.value)}
                          className="h-10 bg-black/20 border-zinc-800 text-xs text-white rounded-lg focus:ring-blue-500/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-1">Price ($)</Label>
                        <Input
                          value={asset.price}
                          onChange={(e) => updateAsset(idx, 'price', e.target.value)}
                          className="h-10 bg-black/20 border-zinc-800 text-xs text-white rounded-lg focus:ring-blue-500/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-1">Asset Class</Label>
                        <select
                          value={asset.assetClass || 'US Stocks'}
                          onChange={(e) => updateAsset(idx, 'assetClass', e.target.value)}
                          className="w-full h-10 bg-black/80 border border-white/50 text-xs text-zinc-300 rounded-xl focus:ring-blue-500/20 outline-none px-2"
                        >
                          <option value="US Stocks">US Stocks</option>
                          <option value="Non-US Stocks">Non-US Stocks</option>
                          <option value="Bonds">Bonds</option>
                          <option value="Alternatives">Alternatives</option>
                          <option value="Cash">Cash</option>
                        </select>
                      </div>
                      <div className="space-y-1 sm:col-span-3">
                        <Label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-1">Total Value ($)</Label>
                        <Input
                          value={asset.totalValue}
                          onChange={(e) => updateAsset(idx, 'totalValue', e.target.value)}
                          className="h-10 bg-black/20 border-zinc-800 text-xs text-blue-400 font-bold rounded-lg focus:ring-blue-500/20"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => removeAsset(idx)}
                      className="absolute -top-2 -right-2 w-7 h-7 bg-red-500/10 border border-red-500/20 text-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {extractedAssets.length === 0 && (
                  <div className="py-12 text-center border-2 border-dashed border-zinc-800 rounded-3xl">
                    <p className="text-zinc-500 font-medium">No assets found. Try a clearer screenshot.</p>
                  </div>
                )}

                <Button
                  onClick={() => setExtractedAssets([...extractedAssets, { symbol: '', name: '', quantity: 0, price: 0, totalValue: 0, assetClass: 'US Stocks' }])}
                  variant="outline"
                  className="w-full h-12 border-dashed border-zinc-800 bg-transparent text-zinc-500 hover:text-white hover:border-zinc-600 rounded-2xl flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add Asset Manually
                </Button>
              </div>
            </div>

            <div className="shrink-0 px-8 sm:px-10 pb-8 pt-4 flex gap-4 bg-[#0c0c0e] border-t border-zinc-900/50">
              <Button
                onClick={() => setUploadStatus('idle')}
                variant="outline"
                className="flex-1 h-12 border-zinc-800 bg-transparent text-zinc-500 font-bold rounded-2xl hover:bg-zinc-900 hover:text-white"
              >
                Back
              </Button>
              <Button
                onClick={handleSavePortfolio}
                disabled={isLoading || extractedAssets.length === 0}
                className="flex-[2] h-12 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-[0_12px_24px_-8px_rgba(59,130,246,0.3)] transition-all"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm & Save'}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={startExtraction} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 px-8 sm:px-10 pb-8 pt-4 space-y-6 overflow-y-auto">

              {/* Title */}
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Portfolio Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Retirement 401k"
                  disabled={isLoading}
                  className="h-12 bg-[#161618] border-zinc-800/80 rounded-2xl text-white placeholder:text-zinc-700 focus:ring-blue-500/20"
                />
              </div>

              {/* Upload */}
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Screenshot</Label>
                <div
                  onClick={() => !isLoading && fileInputRef.current?.click()}
                  className={`
                    relative h-48 rounded-[24px] border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden
                    ${previewUrl ? 'border-blue-500/40 bg-blue-500/5' : 'border-zinc-800/60 bg-[#161618] hover:border-zinc-700'}
                    ${isLoading ? 'opacity-50 grayscale' : ''}
                  `}
                >
                  {previewUrl ? (
                    <>
                      <img src={previewUrl} alt="Preview" className="w-full h-full object-cover opacity-30 blur-[1px]" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20">
                        <FileImage className="w-10 h-10 text-white/40 mb-2" />
                        <span className="text-[13px] font-bold text-white/80">{selectedFile?.name}</span>
                        <span className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest font-bold">Change Screenshot</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-zinc-900 flex items-center justify-center text-zinc-500 mb-3 border border-zinc-800/50">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-[14px] font-bold text-zinc-300">Choose screenshot</p>
                      <p className="text-[11px] text-zinc-600 mt-1">PNG, JPG, or WEBP</p>
                    </>
                  )}

                  {(uploadStatus === 'uploading' || uploadStatus === 'processing' || uploadStatus === 'saving') && (
                    <div className="absolute inset-0 bg-[#0c0c0e]/95 backdrop-blur-md flex flex-col items-center justify-center space-y-4 animate-in fade-in duration-300">
                      <div className="relative">
                        <div className="w-14 h-14 rounded-full border-2 border-blue-500/20" />
                        <div className="absolute top-0 left-0 w-14 h-14 rounded-full border-t-2 border-blue-500 animate-spin" />
                        <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-blue-500 animate-pulse" />
                      </div>
                      <div className="text-center">
                        <p className="text-[14px] font-bold text-white tracking-tight">
                          {uploadStatus === 'uploading' ? 'Uploading...' : uploadStatus === 'saving' ? 'Saving Portfolio...' : 'Reading Assets...'}
                        </p>
                        <p className="text-[11px] text-zinc-500 font-medium">AI is processing your image</p>
                      </div>
                    </div>
                  )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
              </div>

              {uploadStatus === 'error' && (
                <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-[11px] font-bold uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4" /> Extraction failed. Please try again.
                </div>
              )}
            </div>

            <div className="shrink-0 px-8 sm:px-10 pb-8 pt-4 flex gap-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading} className="flex-1 h-12 border-zinc-900 bg-transparent text-zinc-500 font-bold rounded-2xl">
                Discard
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !selectedFile || !title}
                className="flex-[2] h-12 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-[0_12px_24px_-8px_rgba(59,130,246,0.3)] transition-all"
              >
                Start Snip
              </Button>
            </div>
          </form>
        )}
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #27272a; border-radius: 10px; }
      `}</style>
    </div>
  );
}
