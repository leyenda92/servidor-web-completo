const metrics = {
  requests: 0,
  errors: 0,
  responseTimes: [],
  endpoints: {}
};

function metricsMiddleware(req, res, next) {
  const start = Date.now();
  metrics.requests++;

  const endpoint = `${req.method} ${req.path}`;
  if (!metrics.endpoints[endpoint]) {
    metrics.endpoints[endpoint] = { count: 0, avgTime: 0, times: [] };
  }
  metrics.endpoints[endpoint].count++;

  res.on('finish', () => {
    const duration = Date.now() - start;
    metrics.responseTimes.push(duration);
    metrics.endpoints[endpoint].times.push(duration);
    
    if (res.statusCode >= 400) {
      metrics.errors++;
    }

    // Calcular promedio
    const times = metrics.endpoints[endpoint].times;
    metrics.endpoints[endpoint].avgTime = 
      times.reduce((a, b) => a + b, 0) / times.length;
  });

  next();
}

function getMetrics() {
  const avgResponseTime = metrics.responseTimes.length > 0
    ? metrics.responseTimes.reduce((a, b) => a + b, 0) / metrics.responseTimes.length
    : 0;

  return {
    totalRequests: metrics.requests,
    totalErrors: metrics.errors,
    averageResponseTime: Math.round(avgResponseTime),
    endpoints: Object.entries(metrics.endpoints).map(([endpoint, data]) => ({
      endpoint,
      count: data.count,
      avgTime: Math.round(data.avgTime)
    }))
  };
}

module.exports = { metricsMiddleware, getMetrics };