import { getMarket, getMarketHistory } from "@/lib/polymarket";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PriceHistoryChart from "@/components/PriceHistoryChart";

export default async function MarketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const market = await getMarket(id);

  if (!market) {
    notFound();
  }

  // Fetch history for the first two outcomes (usually Yes/No) or all if few
  const historyPromises = market.clobTokenIds.slice(0, 2).map(async (tokenId, index) => {
    const history = await getMarketHistory(tokenId, "1d");
    return {
      name: market.outcomes[index] || `Outcome ${index + 1}`,
      history,
      color: index === 0 ? "#22c55e" : "#ef4444", // Green for first (Yes), Red for second (No)
    };
  });

  const historyData = await Promise.all(historyPromises);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 p-8 font-sans">
      <Link href="/" className="inline-flex items-center text-neutral-400 hover:text-white mb-8 transition-colors">
        ← Back to Markets
      </Link>

      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            {market.images?.market_image && (
              <Image
                src={market.images.market_image}
                alt={market.ticker}
                width={80}
                height={80}
                className="rounded-full border-2 border-neutral-700"
              />
            )}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm font-bold bg-blue-900/50 text-blue-200 px-3 py-1 rounded uppercase tracking-wider border border-blue-800">
                  {market.category}
                </span>
                {market.active ? (
                  <span className="flex items-center gap-2 text-xs font-bold text-green-400 uppercase tracking-wider">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Active
                  </span>
                ) : (
                  <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                    Closed
                  </span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-black leading-tight">
                {market.question}
              </h1>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-neutral-900 border border-neutral-800 p-6 rounded-lg">
              <h2 className="text-xl font-bold mb-4 border-b border-neutral-800 pb-2">Price History (Last 30 Days)</h2>
              <PriceHistoryChart data={historyData} />
            </section>

            <section className="bg-neutral-900 border border-neutral-800 p-6 rounded-lg">
              <h2 className="text-xl font-bold mb-4 border-b border-neutral-800 pb-2">Outcomes</h2>
              <div className="space-y-4">
                {market.outcomes.map((outcome, index) => {
                  const price = Number(market.outcomePrices[index]);
                  const percentage = Math.round(price * 100);
                  
                  return (
                    <div key={outcome} className="space-y-2">
                      <div className="flex justify-between items-end">
                        <span className="font-bold text-lg">{outcome}</span>
                        <span className="font-mono text-2xl font-bold text-blue-400">{percentage}%</span>
                      </div>
                      <div className="h-4 bg-neutral-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${index === 0 ? 'bg-green-500' : 'bg-red-500'}`} 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="bg-neutral-900 border border-neutral-800 p-6 rounded-lg">
              <h2 className="text-xl font-bold mb-4 border-b border-neutral-800 pb-2">Description</h2>
              <div className="prose prose-invert max-w-none text-neutral-300">
                <p>{market.description}</p>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-lg">
              <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider mb-4">Market Stats</h2>
              <dl className="space-y-4">
                <div>
                  <dt className="text-neutral-500 text-sm">Volume</dt>
                  <dd className="text-2xl font-mono font-bold">
                    ${Number(market.volume).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500 text-sm">End Date</dt>
                  <dd className="font-medium">
                    {new Date(market.endDate).toLocaleDateString(undefined, { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-lg">
              <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider mb-4">Details</h2>
              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="text-neutral-500">Market ID</dt>
                  <dd className="font-mono text-neutral-300 break-all">{market.id}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Condition ID</dt>
                  <dd className="font-mono text-neutral-300 break-all">{market.conditionId}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
