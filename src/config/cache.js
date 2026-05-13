import NodeCache from "node-cache";

const cache = new NodeCache({ stdTTL: 120, checkperiod: 60 });

const flushByPrefix = (prefix) => {
  const keys = cache.keys();
  const matchingKeys = keys.filter((key) => key.startsWith(prefix));
  if (matchingKeys.length > 0) {
    cache.del(matchingKeys);
  }
};

const flushDealCaches = () => {
  flushByPrefix("deals:");
  flushByPrefix("analytics:");
};

const cacheMiddleware = (keyPrefix, ttl) => {
  return (req, res, next) => {
    const key = `${keyPrefix}:${req.originalUrl}:${req.user?.id || "anon"}`;
    const cached = cache.get(key);

    if (cached) {
      return res.json(cached);
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      cache.set(key, body, ttl);
      return originalJson(body);
    };

    next();
  };
};

export { cache, flushByPrefix, flushDealCaches, cacheMiddleware };
