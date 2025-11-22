# Database Migrations

This directory contains SQL migration files for the AntiCEX exchange database.

## Migration Files

### 001_create_market_stats_24h.sql
Creates the `market_stats_24h` table for storing 24-hour market statistics.

**Tables:**
- `market_stats_24h` - Cached 24h statistics for all markets

**Indexes:**
- `idx_market_id` - For market lookups
- `idx_market_symbol` - For symbol-based queries
- `idx_price_change_pct` - For gainers/losers queries
- `idx_volume_24h_quote` - For volume-based sorting
- `idx_updated_at` - For freshness checks
- `idx_price_change_volume` - Composite index for gainers/losers
- `idx_volume_24h_quote_desc` - For volume sorting

## Running Migrations

### MySQL/MariaDB
```bash
mysql -u username -p database_name < migrations/001_create_market_stats_24h.sql
```

### PostgreSQL
```bash
psql -U username -d database_name -f migrations/001_create_market_stats_24h.sql
```

### Using Migration Tool
If using a migration tool like Prisma, Sequelize, or TypeORM, apply these migrations through your tool's CLI.

## Migration Strategy

1. **Development:** Run migrations manually or via migration tool
2. **Production:** Use migration tool with rollback support
3. **Testing:** Run migrations before test suite

## Notes

- All price/volume fields use `DECIMAL(30, 8)` for precision
- `market_id` is optional for backward compatibility (will be required in future)
- Foreign key to `markets` table is commented out (uncomment when markets table exists)
- All timestamps use database default (CURRENT_TIMESTAMP)

