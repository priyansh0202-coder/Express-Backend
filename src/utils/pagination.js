const buildPaginationArgs = (query, defaultLimit = 20) => {
  const limit = Math.min(parseInt(query.limit) || defaultLimit, 100);
  const args = { take: limit };

  if (query.cursor) {
    args.skip = 1;
    args.cursor = { id: parseInt(query.cursor) };
  }

  return args;
};

const buildPaginationMeta = (data, limit) => {
  const hasMore = data.length === limit;
  const nextCursor = hasMore && data.length > 0 ? data[data.length - 1].id : null;

  return {
    hasMore,
    nextCursor,
    count: data.length,
  };
};

export { buildPaginationArgs, buildPaginationMeta };
