import {JellyfinCredentials, StoredSession} from '../types';

export function buildJellyfinCredentials(session: StoredSession): JellyfinCredentials {
  return {
    Servers: [
      {
        Id: session.serverId ?? session.serverUrl,
        Name: session.serverName ?? 'Jellyfin',
        ManualAddress: session.serverUrl,
        LocalAddress: session.serverUrl,
        LastConnectionMode: 'Manual',
        UserId: session.userId ?? '',
        AccessToken: session.accessToken ?? '',
        DateLastAccessed: session.lastAuthenticatedAt ?? Date.now(),
      },
    ],
  };
}

export function buildWebViewInjectedScript(credentials: JellyfinCredentials): string {
  const serializedCredentials = JSON.stringify(credentials);

  return `
    (function () {
      var credentials = ${JSON.stringify(serializedCredentials)};
      var storageKey = 'jellyfin_credentials';

      function ensureStyles() {
        var existing = document.getElementById('kepler-jellyfin-tv-styles');
        if (existing) {
          return;
        }

        var style = document.createElement('style');
        style.id = 'kepler-jellyfin-tv-styles';
        style.textContent = [
          '*:focus { outline: 3px solid #f6c945 !important; outline-offset: 4px !important; }',
          'button, a, [role="button"], input, select, textarea, [tabindex] { -webkit-tap-highlight-color: transparent; }',
          'html, body { scroll-behavior: auto; }'
        ].join('\n');
        (document.head || document.documentElement).appendChild(style);
      }

      function persistCredentials() {
        try {
          localStorage.setItem(storageKey, credentials);
        } catch (error) {
          console.warn('Unable to seed Jellyfin credentials', error);
        }
      }

      function getFocusableElements() {
        return Array.prototype.slice.call(
          document.querySelectorAll(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [role="button"], [tabindex]:not([tabindex="-1"])'
          )
        ).filter(function (element) {
          var rect = element.getBoundingClientRect();
          var style = window.getComputedStyle(element);
          return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
        });
      }

      function getCenter(rect) {
        return {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
      }

      function moveFocus(direction) {
        var current = document.activeElement;
        var candidates = getFocusableElements();

        if (!candidates.length) {
          return;
        }

        if (!current || candidates.indexOf(current) === -1) {
          candidates[0].focus();
          return;
        }

        var currentRect = current.getBoundingClientRect();
        var currentCenter = getCenter(currentRect);
        var best = null;
        var bestDistance = Infinity;

        candidates.forEach(function (candidate) {
          if (candidate === current) {
            return;
          }

          var rect = candidate.getBoundingClientRect();
          var center = getCenter(rect);
          var dx = center.x - currentCenter.x;
          var dy = center.y - currentCenter.y;

          if (direction === 'left' && dx >= -12) return;
          if (direction === 'right' && dx <= 12) return;
          if (direction === 'up' && dy >= -12) return;
          if (direction === 'down' && dy <= 12) return;

          var distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < bestDistance) {
            best = candidate;
            bestDistance = distance;
          }
        });

        if (best) {
          best.focus();
        }
      }

      function activateFocusedElement() {
        var current = document.activeElement;
        if (!current) {
          return;
        }

        if (typeof current.click === 'function') {
          current.click();
          return;
        }

        var clickEvent = new MouseEvent('click', {bubbles: true, cancelable: true, view: window});
        current.dispatchEvent(clickEvent);
      }

      function postNativeMessage(payload) {
        try {
          if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
            window.ReactNativeWebView.postMessage(JSON.stringify(payload));
          }
        } catch (error) {
          console.warn('Unable to post native message', error);
        }
      }

      function handleKeyDown(event) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          moveFocus('left');
          return;
        }

        if (event.key === 'ArrowRight') {
          event.preventDefault();
          moveFocus('right');
          return;
        }

        if (event.key === 'ArrowUp') {
          event.preventDefault();
          moveFocus('up');
          return;
        }

        if (event.key === 'ArrowDown') {
          event.preventDefault();
          moveFocus('down');
          return;
        }

        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activateFocusedElement();
          return;
        }

        if (event.key === 'Escape' || event.key === 'Backspace') {
          event.preventDefault();
          postNativeMessage({type: 'back'});
        }
      }

      persistCredentials();
      ensureStyles();
      window.addEventListener('keydown', handleKeyDown, true);

      window.setTimeout(function () {
        var firstFocusable = getFocusableElements()[0];
        if (firstFocusable) {
          firstFocusable.focus();
        }
      }, 250);
    })();
    true;
  `;
}
