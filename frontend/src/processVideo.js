export async function processVideo(baseUrl, formData, onProgress, signal) {
  // Only retry the health check. Replaying a POST could start a second analysis.
  const deadline = Date.now() + 90000;
  while (true) {
    signal.throwIfAborted();
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      throw new Error('The processing server is unavailable. Your video was not sent. Please try again in a few minutes.');
    }
    const health = await fetch(`${baseUrl}/api/health`, {
      cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(Math.min(15000, remaining))]),
    }).catch(() => null);
    signal.throwIfAborted();
    // The previous API version returns 404 until the backend deployment finishes.
    if (health?.ok || health?.status === 404) break;
    if (health && health.status < 500) {
      throw new Error(`Could not reach the processing server (HTTP ${health.status}).`);
    }
    onProgress('Waiting for the processing server to start…');
    await new Promise(resolve => setTimeout(resolve, Math.max(0, Math.min(5000, deadline - Date.now()))));
  }

  onProgress('Sending video source…');
  const response = await fetch(`${baseUrl}/api/process`, { method: 'POST', body: formData, signal })
    .catch(() => { throw new Error('Lost connection to the processing server. Check your history before retrying.'); });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(typeof error?.detail === 'string' ? error.detail : `Processing failed (HTTP ${response.status}).`);
  }
  if (!response.body || !response.headers.get('content-type')?.includes('text/event-stream')) {
    throw new Error('Unexpected response from the processing server. Please try again.');
  }
  return response.body;
}
