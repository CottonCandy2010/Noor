const appJson = require('./app.json');

// supportsTablet is false on purpose.
// A portrait-only iPad app can fail App Store upload (ITMS-90474) unless
// every orientation is listed. Expo would then add the missing iPad
// orientations, so the portrait lock would not hold on iPad. The old
// opt-out, requireFullScreen, is deprecated and no longer stops resizing.
// Edhita will decide the iPad setup later.
module.exports = appJson;
