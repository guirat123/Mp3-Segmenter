// Maximum upload size accepted by the deployed serverless backend.
// Vercel's serverless functions cap request bodies at ~4.5 MB, so we use 4 MB
// to stay safely under that limit and surface a friendly error before we even
// hit the network.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_UPLOAD_MB = MAX_UPLOAD_BYTES / (1024 * 1024);
