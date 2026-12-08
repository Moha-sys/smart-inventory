// alert-service as a thin translator: Prometheus alerts in, frontend rows out.
// No database, no polling. Prometheus decides what is an alert.
const express = require('express');
const cors = require('cors');
const client = require('prom-client');

const PORT = Number(process.env.PORT || 3001);
const PROMETHEUS_URL = process.env.PROMETHEUS_URL || 'http://prometheus:9090';
const ALERT_NAMES = ['LowStock', 'OutOfStock'];

// Metrics (same names as before, so the existing Prometheus scrape job and rules keep working)
client.collectDefaultMetrics();

const upstreamFailures = new client.Counter({
  name: 'alert_poll_failures_total',
  help: 'Failed requests to Prometheus',
});

const app = express();
app.use(cors());

async function promGet(path) {
  const res = await fetch(`${PROMETHEUS_URL}${path}`);
  if (!res.ok) throw new Error(`prometheus responded ${res.status}`);
  return res.json();
}

async function firingAlerts() {
  const [alertsBody, reorderBody] = await Promise.all([
    promGet('/api/v1/alerts'),
    // reorder level is not part of the alert itself, so look it up by sku
    promGet(`/api/v1/query?query=${encodeURIComponent('inventory_item_reorder_level')}`).catch(() => null),
  ]);

  const reorderBySku = {};
  for (const r of reorderBody?.data?.result ?? []) {
    reorderBySku[r.metric.sku] = Number(r.value[1]);
  }

  return alertsBody.data.alerts
    .filter((a) => a.state === 'firing' && ALERT_NAMES.includes(a.labels.alertname))
    .map((a, i) => ({
      id: i + 1,
      item_id: null,
      sku: a.labels.sku,
      name: a.labels.name,
      quantity: Number(a.value),
      reorder_level: reorderBySku[a.labels.sku] ?? null,
      severity: a.labels.severity === 'critical' ? 'critical' : 'warning',
      status: 'active',
      created_at: a.activeAt,
      resolved_at: null,
    }))
    .sort((x, y) => new Date(y.created_at) - new Date(x.created_at));
}

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

app.get('/alerts', async (req, res) => {
  try {
    // Prometheus only knows currently firing alerts, so there is no resolved history
    if (req.query.status === 'resolved') return res.json([]);
    res.json(await firingAlerts());
  } catch (err) {
    upstreamFailures.inc();
    console.error(err.message);
    res.status(502).json({ error: 'Could not reach Prometheus' });
  }
});

// Kept so the frontend's "check now" button doesn't break; Prometheus evaluates on its own schedule
app.post('/alerts/check', (_req, res) => res.json({ status: 'checked' }));

app.listen(PORT, () => console.log(`Newalert-service (prometheus translator) listening on ${PORT}`));