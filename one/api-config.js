// ONE API Configuration
// Update this with your server URL

const ONE_CONFIG = {
  // API Base URL - Change this to your server
  API_BASE: window.location.origin + '/server/api.php',

  /* No demo accounts, no sample credentials.
     This file used to carry two fully-populated fake users — names, roles,
     employers and real-looking ONE PINs. Nothing referenced them, but a PIN in
     a shipped asset is a PIN somebody can try, and a "demo user" in the client
     invites a future screen to render fabricated data again. Accounts are
     created and authenticated by the server, so there is nothing to list here. */
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ONE_CONFIG;
}
