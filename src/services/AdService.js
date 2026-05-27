import { Capacitor } from '@capacitor/core';
import { AdMob } from '@capacitor-community/admob';

const TEST_AD_UNITS = {
  androidRewarded: 'ca-app-pub-3940256099942544/5224354917',
  androidInterstitial: 'ca-app-pub-3940256099942544/1033173712',
};

const AD_UNITS = {
  rewarded: import.meta.env.VITE_ADMOB_REWARDED_ID || TEST_AD_UNITS.androidRewarded,
  interstitial: import.meta.env.VITE_ADMOB_INTERSTITIAL_ID || TEST_AD_UNITS.androidInterstitial,
};

let initialized = false;

export async function initializeAds() {
  if (initialized || !Capacitor.isNativePlatform()) {
    initialized = true;
    return true;
  }

  try {
    await AdMob.initialize({
      initializeForTesting: !import.meta.env.PROD,
    });
    initialized = true;
    return true;
  } catch (error) {
    console.warn('[AdMob] initialize failed:', error);
    return false;
  }
}

export async function showRewardAd(placement = 'reward') {
  if (!Capacitor.isNativePlatform()) {
    console.log(`[AdMob] web fallback reward: ${placement}`);
    return true;
  }

  const ready = await initializeAds();
  if (!ready) return false;

  try {
    await AdMob.prepareRewardVideoAd({
      adId: AD_UNITS.rewarded,
      isTesting: !import.meta.env.PROD,
      immersiveMode: true,
    });
    const reward = await AdMob.showRewardVideoAd();
    console.log('[AdMob] rewarded:', placement, reward);
    return true;
  } catch (error) {
    console.warn('[AdMob] reward failed:', placement, error);
    return false;
  }
}

export async function showInterstitialAd(placement = 'interstitial') {
  if (!Capacitor.isNativePlatform()) return true;

  const ready = await initializeAds();
  if (!ready) return false;

  try {
    await AdMob.prepareInterstitial({
      adId: AD_UNITS.interstitial,
      isTesting: !import.meta.env.PROD,
      immersiveMode: true,
    });
    await AdMob.showInterstitial();
    console.log('[AdMob] interstitial:', placement);
    return true;
  } catch (error) {
    console.warn('[AdMob] interstitial failed:', placement, error);
    return false;
  }
}
