"use client";

import { Market } from "@/lib/polymarket";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const CATEGORIES = [
  { id: "", label: "All" },
  { id: "crypto", label: "Crypto" },
  { id: "politics", label: "Politics" },
  { id: "sports", label: "Sports" },
  { id: "pop-culture", label: "Pop Culture" },
  { id: "science", label: "Science" },
];

export default function Home() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMarkets() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCategory) {
          params.append("tag", selectedCategory);
        }
        const response = await fetch(`/api/markets?${params.toString()}`);
        const data = await response.json();
        setMarkets(data);
      } catch (error) {
        console.error("Error fetching markets:", error);
        setMarkets([]);
      }
      setLoading(false);
    }
    fetchMarkets();
  }, [selectedCategory]);

  const totalVolume = markets.reduce((acc, m) => acc + Number(m.volume), 0);
  const activeMarkets = markets.filter(m => m.active).length;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 font-sans selection:bg-blue-500 selection:text-white">
      {/* Hero Section */}
      <header className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-sm flex items-center justify-center font-black text-xl">P</div>
            <h1 className="text-xl font-black uppercase tracking-tighter">
              Poly<span className="text-blue-500">Edge</span>
            </h1>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-bold text-neutral-400 uppercase tracking-wider">
            <Link href="#" className="hover:text-white transition-colors">Markets</Link>
            <Link href="#" className="hover:text-white transition-colors">Portfolio</Link>
            <Link href="#" className="hover:text-white transition-colors">Activity</Link>
          </nav>
          <button className="bg-white text-black px-4 py-2 text-sm font-bold uppercase tracking-wider hover:bg-neutral-200 transition-colors">
            Connect Wallet
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-16">
          <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-6 leading-none">
            Trade on the <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">
              World's Events
            </span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl">
            <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-lg">
              <div className="text-neutral-500 text-xs font-bold uppercase tracking-wider mb-1">Total Volume</div>
              <div className="text-2xl font-mono font-bold">${(totalVolume / 1000000).toFixed(1)}M</div>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-lg">
              <div className="text-neutral-500 text-xs font-bold uppercase tracking-wider mb-1">Active Markets</div>
              <div className="text-2xl font-mono font-bold">{activeMarkets}</div>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-lg">
              <div className="text-neutral-500 text-xs font-bold uppercase tracking-wider mb-1">TVL</div>
              <div className="text-2xl font-mono font-bold">$42.5M</div>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-lg">
              <div className="text-neutral-500 text-xs font-bold uppercase tracking-wider mb-1">Traders</div>
              <div className="text-2xl font-mono font-bold">12.4K</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <h3 className="text-2xl font-bold flex items-center gap-2">
            <span className="w-2 h-8 bg-blue-500 rounded-sm"></span>
            Trending Markets
          </h3>
          
          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? "bg-blue-600 text-white"
                    : "bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {markets.map((market) => (
              <Link
                href={`/markets/${market.id}`}
                key={market.id}
                className="bg-neutral-900 border border-neutral-800 hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.1)] transition-all duration-300 p-0 flex flex-col h-full group rounded-xl overflow-hidden"
              >
                <div className="p-6 flex flex-col h-full">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {market.images?.market_image ? (
                        <Image
                          src={market.images.market_image}
                          alt={market.ticker}
                          width={48}
                          height={48}
                          className="rounded-full border-2 border-neutral-800 group-hover:border-blue-500/30 transition-colors"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-2xl">
                          ?
                        </div>
                      )}
                      <div>
                        <span className="text-[10px] font-bold bg-neutral-800 text-neutral-400 px-2 py-0.5 rounded uppercase tracking-wider border border-neutral-700">
                          {market.category}
                        </span>
                      </div>
                    </div>
                    {market.active && (
                      <div className="flex items-center gap-1.5 bg-green-900/20 px-2 py-1 rounded-full border border-green-900/30">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-[10px] font-bold text-green-500 uppercase tracking-wide">Live</span>
                      </div>
                    )}
                  </div>

                  <h2 className="text-lg font-bold leading-tight mb-6 flex-grow group-hover:text-blue-400 transition-colors line-clamp-3">
                    {market.question}
                  </h2>

                  <div className="space-y-4 mt-auto">
                    <div className="space-y-2">
                      {market.outcomes.slice(0, 2).map((outcome: string, index: number) => {
                        const price = Number(market.outcomePrices[index]);
                        const percentage = Math.round(price * 100);
                        const isYes = index === 0;
                        
                        return (
                          <div key={outcome} className="group/outcome relative">
                            <div className="flex justify-between items-center text-sm font-bold mb-1 z-10 relative">
                              <span className="text-neutral-300">{outcome}</span>
                              <span className={isYes ? "text-green-400" : "text-red-400"}>{percentage}%</span>
                            </div>
                            <div className="h-2 bg-neutral-800 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${isYes ? 'bg-green-500' : 'bg-red-500'} transition-all duration-500`} 
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-4 border-t border-neutral-800 flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Volume</span>
                        <span className="font-mono font-bold text-sm text-neutral-300">
                          ${Number(market.volume).toLocaleString(undefined, {
                            maximumFractionDigits: 0,
                            notation: "compact"
                          })}
                        </span>
                      </div>
                      <button className="bg-white text-black px-4 py-1.5 rounded text-xs font-bold uppercase tracking-wider hover:bg-blue-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-200">
                        Trade
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
