export interface Market {
  id: string;
  question: string;
  conditionId: string;
  slug: string;
  resolutionTime: string;
  endDate: string;
  description: string;
  category: string;
  ticker: string;
  volume: string;
  active: boolean;
  closed: boolean;
  marketMakerAddress: string;
  createdAt: string;
  updatedAt: string;
  outcomePrices: string[];
  outcomes: string[];
  clobTokenIds: string[];
  images?: {
    market_image?: string;
  };
}

interface RawMarket extends Omit<Market, 'outcomes' | 'outcomePrices' | 'clobTokenIds'> {
  outcomes: string;
  outcomePrices: string;
  clobTokenIds: string;
}

export async function getMarkets(tag?: string): Promise<Market[]> {
  try {
    const params = new URLSearchParams({
      active: "true",
      closed: "false",
      limit: "20",
      sort: "volume"
    });
    
    if (tag) {
      params.append("tag", tag);
    }

    const response = await fetch(`https://gamma-api.polymarket.com/markets?${params.toString()}`, {
      next: { revalidate: 60 }, // Cache for 60 seconds
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch markets: ${response.statusText}`);
    }

    const data = await response.json() as RawMarket[];
    
    return data.map(market => {
      let outcomes: string[] = [];
      let outcomePrices: string[] = [];
      let clobTokenIds: string[] = [];

      try {
        outcomes = typeof market.outcomes === 'string' ? JSON.parse(market.outcomes) : (market.outcomes || []);
      } catch (e) {
        console.error(`Failed to parse outcomes for market ${market.id}`, e);
      }

      try {
        outcomePrices = typeof market.outcomePrices === 'string' ? JSON.parse(market.outcomePrices) : (market.outcomePrices || []);
      } catch (e) {
        console.error(`Failed to parse outcomePrices for market ${market.id}`, e);
      }

      try {
        clobTokenIds = typeof market.clobTokenIds === 'string' ? JSON.parse(market.clobTokenIds) : (market.clobTokenIds || []);
      } catch (e) {
        console.error(`Failed to parse clobTokenIds for market ${market.id}`, e);
      }

      return {
        ...market,
        outcomes,
        outcomePrices,
        clobTokenIds
      };
    });
  } catch (error) {
    console.error("Error fetching markets:", error);
    return [];
  }
}

export async function getMarket(id: string): Promise<Market | null> {
  try {
    const response = await fetch(`https://gamma-api.polymarket.com/markets/${id}`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Failed to fetch market ${id}: ${response.statusText}`);
    }

    const market = await response.json() as RawMarket;
    
    let outcomes: string[] = [];
    let outcomePrices: string[] = [];
    let clobTokenIds: string[] = [];

    try {
      outcomes = typeof market.outcomes === 'string' ? JSON.parse(market.outcomes) : (market.outcomes || []);
    } catch (e) {
      console.error(`Failed to parse outcomes for market ${market.id}`, e);
    }

    try {
      outcomePrices = typeof market.outcomePrices === 'string' ? JSON.parse(market.outcomePrices) : (market.outcomePrices || []);
    } catch (e) {
      console.error(`Failed to parse outcomePrices for market ${market.id}`, e);
    }

    try {
      clobTokenIds = typeof market.clobTokenIds === 'string' ? JSON.parse(market.clobTokenIds) : (market.clobTokenIds || []);
    } catch (e) {
      console.error(`Failed to parse clobTokenIds for market ${market.id}`, e);
    }

    return {
      ...market,
      outcomes,
      outcomePrices,
      clobTokenIds
    };
  } catch (error) {
    console.error(`Error fetching market ${id}:`, error);
    return null;
  }
}

export interface PriceHistoryPoint {
  t: number;
  p: number;
}

export async function getMarketHistory(clobTokenId: string, interval: string = "1d"): Promise<PriceHistoryPoint[]> {
  try {
    const response = await fetch(`https://clob.polymarket.com/prices-history?market=${clobTokenId}&interval=${interval}`, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch history for ${clobTokenId}: ${response.statusText}`);
    }

    const data = await response.json();
    return data.history || [];
  } catch (error) {
    console.error(`Error fetching history for ${clobTokenId}:`, error);
    return [];
  }
}
