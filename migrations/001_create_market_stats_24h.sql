-- Migration: Create market_stats_24h table
-- Description: Stores 24-hour market statistics for all trading pairs
-- Created: 2024

CREATE TABLE IF NOT EXISTS market_stats_24h (
  id VARCHAR(255) PRIMARY KEY,
  market_id VARCHAR(255) NOT NULL,
  market_symbol VARCHAR(50) UNIQUE NOT NULL,
  base_symbol VARCHAR(20) NOT NULL,
  quote_symbol VARCHAR(20) NOT NULL,
  
  -- Price data (DECIMAL for precision)
  last_price DECIMAL(30, 8) NOT NULL DEFAULT 0,
  open_24h DECIMAL(30, 8) NOT NULL DEFAULT 0,
  price_change_abs DECIMAL(30, 8) NOT NULL DEFAULT 0,
  price_change_pct DECIMAL(10, 4) NOT NULL DEFAULT 0,
  high_24h DECIMAL(30, 8) NOT NULL DEFAULT 0,
  low_24h DECIMAL(30, 8) NOT NULL DEFAULT 0,
  
  -- Volume data (DECIMAL for precision)
  volume_24h_base DECIMAL(30, 8) NOT NULL DEFAULT 0,
  volume_24h_quote DECIMAL(30, 8) NOT NULL DEFAULT 0,
  
  -- Trade count
  trades_24h INT NOT NULL DEFAULT 0,
  
  -- Timestamps
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes for performance
  INDEX idx_market_id (market_id),
  INDEX idx_market_symbol (market_symbol),
  INDEX idx_price_change_pct (price_change_pct),
  INDEX idx_volume_24h_quote (volume_24h_quote),
  INDEX idx_updated_at (updated_at),
  
  -- Foreign key (optional, uncomment if markets table exists)
  -- FOREIGN KEY (market_id) REFERENCES markets(id) ON DELETE CASCADE
);

-- Index for gainers/losers queries (composite index)
CREATE INDEX IF NOT EXISTS idx_price_change_volume 
ON market_stats_24h (price_change_pct DESC, volume_24h_quote DESC);

-- Index for volume queries
CREATE INDEX IF NOT EXISTS idx_volume_24h_quote_desc 
ON market_stats_24h (volume_24h_quote DESC);

