function serializePortfolio(portfolio) {
  if (!portfolio) return {};
  if (portfolio instanceof Map) {
    return Object.fromEntries(portfolio);
  }
  if (typeof portfolio === 'object') {
    const out = {};
    for (const [key, val] of Object.entries(portfolio)) {
      if (val && typeof val === 'object') {
        out[key] = {
          symbol: val.symbol || key,
          quantity: val.quantity ?? 0,
          avgPrice: val.avgPrice ?? 0,
        };
      }
    }
    return out;
  }
  return {};
}

module.exports = { serializePortfolio };
