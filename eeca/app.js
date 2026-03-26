const iframe = document.getElementById('sigmaEmbed');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const errorMessage = document.getElementById('errorMessage');

let refreshTimer = null;

// The API URL — when running locally this points to the Express server,
// when deployed to GitHub Pages this will point to the Cloudflare Worker
const API_URL = window.SIGMA_API_URL || 'https://eeca-embed-jwt.christopher7seven.workers.dev';

async function loadEmbed() {
  loadingState.style.display = '';
  errorState.style.display = 'none';
  iframe.style.display = 'none';

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Server returned ' + res.status);

    const data = await res.json();
    if (data.error) throw new Error(data.error);

    iframe.src = data.url;

    iframe.onload = () => {
      loadingState.style.display = 'none';
      iframe.style.display = 'block';
    };

    iframe.onerror = () => {
      showError('The embed failed to load. Check your Sigma credentials.');
    };

    // Auto-refresh JWT before expiry (refresh at 80% of session length)
    if (refreshTimer) clearTimeout(refreshTimer);
    const refreshIn = (data.expiresIn || 3600) * 0.8 * 1000;
    refreshTimer = setTimeout(loadEmbed, refreshIn);
  } catch (err) {
    showError(err.message || 'Unable to load the analytics dashboard.');
  }
}

function showError(msg) {
  loadingState.style.display = 'none';
  errorState.style.display = '';
  errorMessage.textContent = msg;
}

loadEmbed();
